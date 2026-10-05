-- Rushayat V1 Phase 4A database security hardening
-- Code-first migration. Live Supabase application/verification is intentionally deferred.

-- ============================================================
-- SAFE PUBLIC CATALOG READ MODEL
-- Customers must never receive exact inventory quantities.
-- Keep the existing row-level catalog policies and additionally
-- remove column-level SELECT privilege for the internal inventory
-- quantities. The safe catalog views below expose only storefront
-- fields and remain protected by the underlying RLS policies.

revoke select (stock_quantity) on public.products from anon, authenticated;
revoke select (stock_quantity) on public.product_variations from anon, authenticated;

drop view if exists public.catalog_product_images;
drop view if exists public.catalog_product_variations;
drop view if exists public.catalog_products;

create view public.catalog_products
with (security_invoker = true)
as
select
  p.id,
  p.category_id,
  p.name,
  p.slug,
  p.description,
  p.has_variations,
  p.base_price,
  p.offer_price,
  p.availability_status,
  p.display_love_count,
  p.is_visible,
  p.created_at,
  p.updated_at
from public.products p
where p.is_visible = true
  and p.is_archived = false;

create view public.catalog_product_variations
with (security_invoker = true)
as
select
  v.id,
  v.product_id,
  v.name,
  v.color,
  v.size,
  v.price,
  v.offer_price,
  v.description,
  v.availability,
  v.is_active,
  v.created_at,
  v.updated_at
from public.product_variations v
where v.is_active = true
  and exists (
    select 1
    from public.products p
    where p.id = v.product_id
      and p.is_visible = true
      and p.is_archived = false
  );

create view public.catalog_product_images
with (security_invoker = true)
as
select
  pi.id,
  pi.product_id,
  pi.variation_id,
  pi.storage_path,
  pi.sort_order,
  pi.is_primary,
  pi.alt_text,
  pi.created_at
from public.product_images pi
where exists (
  select 1
  from public.products p
  where p.id = pi.product_id
    and p.is_visible = true
    and p.is_archived = false
);

grant select on public.catalog_products to anon, authenticated;
grant select on public.catalog_product_variations to anon, authenticated;
grant select on public.catalog_product_images to anon, authenticated;

-- ============================================================
-- PAYMENT INPUT BOUNDARY
-- ============================================================
-- Financial values must be calculated by trusted server/domain code.
-- Customers must not insert arbitrary payment rows directly through
-- the exposed table. A later server-authoritative payment submission
-- RPC/data-access contract will create/update payment records.

drop policy if exists payments_customer_insert on public.payments;

-- ============================================================
-- APPEND-ONLY MESSAGE BOUNDARY
-- ============================================================
-- Messages are business evidence and must not be edited/deleted as
-- an ordinary customer/admin table operation.

drop policy if exists messages_admin on public.messages;

create policy messages_admin_select
on public.messages for select to authenticated
using (public.is_admin());

create policy messages_admin_insert
on public.messages for insert to authenticated
with check (
  public.is_admin()
  and sender_type = 'ADMIN'
  and sender_id = auth.uid()
);

-- ============================================================
-- HISTORICAL PAYMENT / PROOF MUTATION BOUNDARY
-- ============================================================
-- Payment rows are historical financial records. Admins can create
-- and verify/update them, but cannot delete history through RLS.

drop policy if exists payments_admin on public.payments;

create policy payments_admin_select
on public.payments for select to authenticated
using (public.is_admin());

create policy payments_admin_insert
on public.payments for insert to authenticated
with check (public.is_admin());

create policy payments_admin_update
on public.payments for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists proofs_admin on public.payment_proofs;

create policy proofs_admin_select
on public.payment_proofs for select to authenticated
using (public.is_admin());

create policy proofs_admin_insert
on public.payment_proofs for insert to authenticated
with check (public.is_admin());

create policy proofs_admin_update
on public.payment_proofs for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ============================================================
-- ORDER HISTORY BOUNDARY
-- ============================================================
-- Orders are not deletable. Admin updates are still allowed for
-- legitimate operational state changes.

drop policy if exists orders_admin on public.orders;

create policy orders_admin_select
on public.orders for select to authenticated
using (public.is_admin());

create policy orders_admin_insert
on public.orders for insert to authenticated
with check (public.is_admin());

create policy orders_admin_update
on public.orders for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists order_items_admin on public.order_items;

create policy order_items_admin_select
on public.order_items for select to authenticated
using (public.is_admin());

create policy order_items_admin_insert
on public.order_items for insert to authenticated
with check (public.is_admin());

create policy order_items_admin_update
on public.order_items for update to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ============================================================
-- PAYMENT-PROOF STORAGE SAFETY
-- ============================================================
-- Keep payment-proofs private. Customer reads remain restricted to
-- the exact proof row belonging to their own order. Admin reads are
-- restricted by the database payment-proof ownership relationship.
-- File MIME/size/path validation remains a server-side upload concern;
-- the browser never receives a service-role/secret key.

-- ============================================================
-- ATOMIC STOCK CONTRACT
-- Purchase-time stock decrement is concurrency-safe. These narrow
-- functions do not accept prices, discounts, delivery charges, or
-- payment values. Checkout must call the appropriate primitive as
-- part of the same transaction that creates the authoritative order.

create or replace function public.decrement_product_stock(
  p_product_id uuid,
  p_quantity integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'quantity must be greater than zero';
  end if;

  update public.products
  set stock_quantity = stock_quantity - p_quantity,
      updated_at = now()
  where id = p_product_id
    and is_archived = false
    and is_visible = true
    and availability_status = 'AVAILABLE'
    and has_variations = false
    and stock_quantity >= p_quantity;

  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

revoke all on function public.decrement_product_stock(uuid, integer) from public;
grant execute on function public.decrement_product_stock(uuid, integer) to authenticated;

create or replace function public.decrement_variation_stock(
  p_variation_id uuid,
  p_quantity integer
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  affected integer;
begin
  if auth.uid() is null then
    raise exception 'authentication required';
  end if;
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'quantity must be greater than zero';
  end if;

  update public.product_variations v
  set stock_quantity = v.stock_quantity - p_quantity,
      updated_at = now()
  from public.products p
  where v.id = p_variation_id
    and v.product_id = p.id
    and v.is_active = true
    and v.availability = 'AVAILABLE'
    and p.is_archived = false
    and p.is_visible = true
    and v.stock_quantity >= p_quantity;

  get diagnostics affected = row_count;
  return affected = 1;
end;
$$;

revoke all on function public.decrement_variation_stock(uuid, integer) from public;
grant execute on function public.decrement_variation_stock(uuid, integer) to authenticated;

-- ============================================================
-- END
-- ============================================================
