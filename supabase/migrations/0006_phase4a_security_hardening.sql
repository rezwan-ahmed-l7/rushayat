-- Rushayat V1 Phase 4A database security hardening
-- Code-first migration. Live Supabase application/verification is intentionally deferred.

-- ============================================================
-- SAFE PUBLIC CATALOG READ MODEL
-- ============================================================
-- Customers must never receive exact inventory quantities.
-- Keep authoritative tables protected and expose only storefront-safe columns.

drop policy if exists products_public_read on public.products;
drop policy if exists variations_public_read on public.product_variations;
drop policy if exists product_images_public_read on public.product_images;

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

-- Admins may continue using the authoritative tables through their
-- existing admin policies. Do not grant public SELECT on those tables.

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
-- ============================================================
-- No stock-reservation mechanism is introduced here.
-- Purchase-time stock decrement must be implemented as one database
-- transaction with the order creation flow. The implementation must
-- use an atomic conditional UPDATE:
--
--   UPDATE public.product_variations
--   SET stock_quantity = stock_quantity - requested_quantity
--   WHERE id = requested_variation_id
--     AND stock_quantity >= requested_quantity;
--
-- The affected-row count must be checked before the order is committed.
-- A future purchase RPC/domain transaction will own this operation;
-- this migration deliberately does not expose a standalone reservation
-- RPC.

-- ============================================================
-- END
-- ============================================================
