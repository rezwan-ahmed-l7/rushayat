-- Rushayat V1 Phase 4A security boundaries
-- Code-first hardening. Apply to a real Supabase project only after review.
--
-- Goals:
--   1. Prevent storefront callers from reading exact inventory quantities.
--   2. Remove direct client-side payment creation.
--   3. Make customer messages append-only.
--   4. Provide the atomic inventory decrement primitive needed by checkout.
--
-- No live Supabase project is required for this migration to exist in source control.

-- ============================================================
-- INVENTORY CONFIDENTIALITY
-- ============================================================
-- Storefront users may read catalog rows, but exact stock is an
-- internal operational value. PostgreSQL column privileges prevent
-- Data API callers from selecting these columns directly.
revoke select (stock_quantity) on public.products from anon, authenticated;
revoke select (stock_quantity) on public.product_variations from anon, authenticated;

-- Availability remains customer-visible through the existing
-- availability_status / availability columns.

-- ============================================================
-- PAYMENT MUTATION BOUNDARY
-- ============================================================
-- A payment amount/method/purpose is financial state and must be
-- calculated/validated by the server. Customers may not create
-- payment rows directly through the Data API.
drop policy if exists payments_customer_insert on public.payments;

-- ============================================================
-- APPEND-ONLY MESSAGES
-- ============================================================
-- Customers/admins can create messages, but historical messages
-- are evidence and must not be silently edited or deleted.
drop policy if exists messages_admin on public.messages;

create policy messages_admin_select
on public.messages for select
to authenticated
using (public.is_admin());

create policy messages_admin_insert
on public.messages for insert
to authenticated
with check (
  public.is_admin()
  and sender_type = 'ADMIN'
  and sender_id = auth.uid()
);

-- ============================================================
-- HISTORICAL PAYMENT PROTECTION
-- ============================================================
-- Customers can submit a new payment attempt through a future
-- server-authoritative workflow, but cannot update/delete an
-- existing payment record through the Data API.
drop policy if exists payments_admin on public.payments;

create policy payments_admin_select
on public.payments for select
to authenticated
using (public.is_admin());

create policy payments_admin_insert
on public.payments for insert
to authenticated
with check (public.is_admin());

create policy payments_admin_update
on public.payments for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- No DELETE policy is intentionally created.

-- ============================================================
-- HISTORICAL ORDER PROTECTION
-- ============================================================
-- Orders are authoritative financial records. Admin may update
-- operational state through an explicit server/admin workflow,
-- but customers must never write order rows directly.
drop policy if exists orders_admin on public.orders;

create policy orders_admin_select
on public.orders for select
to authenticated
using (public.is_admin());

create policy orders_admin_update
on public.orders for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- No customer INSERT/UPDATE/DELETE policy exists.

-- ============================================================
-- ATOMIC STOCK PRIMITIVE
-- ============================================================
-- This function is intentionally small: it only performs the
-- concurrency-safe inventory decrement. Checkout must call it
-- inside the same transaction as authoritative order creation.
--
-- It is SECURITY DEFINER because the customer-facing role must not
-- receive direct UPDATE access to inventory. The function is
-- explicitly restricted to authenticated callers and has a fixed
-- search_path.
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
-- SECURITY NOTES
-- ============================================================
-- These functions are deliberately narrow and do not accept price,
-- discount, delivery charge, order status, payment status, or other
-- financial values. Checkout must perform server-side revalidation
-- and keep stock mutation + order creation transactionally consistent.
