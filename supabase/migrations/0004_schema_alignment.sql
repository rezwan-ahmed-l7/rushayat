-- Rushayat V1 schema alignment
-- Authority: planning/02-ARCHITECTURE-DATABASE-SPEC.md
-- Purpose: reconcile the initial migrations with the current v1.1 architecture.
-- This is an additive/versioned migration; do not edit earlier applied migrations.

-- ============================================================
-- CATALOG
-- ============================================================

alter table public.products
  rename column sale_price to offer_price;

alter table public.products
  rename column love_count to display_love_count;

alter table public.products
  add column if not exists status text not null default 'ACTIVE';

alter table public.products
  add column if not exists requestable boolean not null default true;

alter table public.products
  add constraint products_status_valid
  check (status in ('DRAFT','ACTIVE','ARCHIVED'));

alter table public.products
  add constraint products_offer_price_nonnegative
  check (offer_price is null or offer_price >= 0);

alter table public.product_variations
  rename column label to name;

alter table public.product_variations
  add column if not exists sku text;

alter table public.product_variations
  add column if not exists offer_price numeric(12,2);

alter table public.product_variations
  add column if not exists description text;

alter table public.product_variations
  add column if not exists availability public.product_availability not null default 'AVAILABLE';

alter table public.product_variations
  add constraint product_variations_offer_price_nonnegative
  check (offer_price is null or offer_price >= 0);

alter table public.product_images
  rename column image_url to storage_path;

alter table public.product_images
  add column if not exists alt_text text not null default 'Product image';

-- ============================================================
-- CART
-- ============================================================

alter table public.carts
  add column if not exists status text not null default 'ACTIVE';

alter table public.carts
  add constraint carts_status_valid
  check (status in ('ACTIVE','CONVERTED','ABANDONED'));

alter table public.cart_items
  add column if not exists unit_price_snapshot numeric(12,2);

alter table public.cart_items
  add column if not exists created_at timestamptz not null default now();

alter table public.cart_items
  add column if not exists updated_at timestamptz not null default now();

-- ============================================================
-- CONVERSATION
-- ============================================================

alter table public.conversations
  add column if not exists closed_at timestamptz;

-- ============================================================
-- ORDERS
-- ============================================================

alter table public.orders
  rename column subtotal_amount to subtotal;

alter table public.orders
  rename column bargain_discount_amount to discount_amount;

alter table public.orders
  rename column delivery_charge_amount to delivery_charge;

alter table public.orders
  add column if not exists customer_note text;

alter table public.orders
  add column if not exists confirmed_at timestamptz;

alter table public.orders
  add column if not exists paid_at timestamptz;

alter table public.orders
  add column if not exists cancelled_at timestamptz;

alter table public.orders
  add column if not exists cancellation_reason text;

alter table public.order_items
  alter column product_id drop not null;

alter table public.order_items
  drop constraint if exists order_items_product_id_fkey;

alter table public.order_items
  add constraint order_items_product_id_fkey
  foreign key (product_id) references public.products(id) on delete set null;

alter table public.order_items
  rename column final_item_amount to line_total;

alter table public.order_items
  add column if not exists created_at timestamptz not null default now();

-- Existing item-level discount is retained for backward compatibility,
-- but order-level discount_amount is the authoritative bargain discount.
alter table public.order_items
  drop constraint if exists order_items_check;

alter table public.order_items
  add constraint order_items_line_total_check
  check (line_total = unit_price * quantity);

alter table public.orders
  add constraint orders_discount_not_above_subtotal
  check (discount_amount <= subtotal);

alter table public.orders
  add constraint orders_final_amount_consistent
  check (final_amount = subtotal - discount_amount + delivery_charge);

alter table public.orders
  add constraint orders_confirmed_at_state_check
  check (
    status = 'PAYMENT_PENDING'
    or confirmed_at is not null
  );

alter table public.orders
  add constraint orders_cancelled_data_check
  check (
    status <> 'CANCELLED'
    or cancelled_at is not null
  );

-- ============================================================
-- PAYMENTS
-- ============================================================

-- A BKASH payment requirement is created before submission, so a
-- PENDING BKASH row must be allowed to have no transaction data yet.
do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select conname
    from pg_constraint
    where conrelid = 'public.payments'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) like '%transaction_id%'
  loop
    execute format(
      'alter table public.payments drop constraint %I',
      constraint_name
    );
  end loop;
end $$;

alter table public.payments
  add constraint payments_bkash_submission_data_check
  check (
    payment_method = 'COD'
    or payment_status in ('PENDING','NOT_REQUIRED')
    or (transaction_id is not null and sender_bkash_number is not null)
  );

alter table public.payments
  add constraint payments_verified_amount_check
  check (
    payment_status <> 'VERIFIED'
    or paid_amount = expected_amount
  );

-- ============================================================
-- PAYMENT PROOFS
-- ============================================================

alter table public.payment_proofs
  add column if not exists storage_path text;

alter table public.payment_proofs
  add column if not exists file_name text;

alter table public.payment_proofs
  add column if not exists mime_type text;

alter table public.payment_proofs
  add column if not exists file_size bigint;

alter table public.payment_proofs
  add column if not exists deleted_at timestamptz;

-- Preserve existing data while moving new application code to storage_path.
update public.payment_proofs
set storage_path = image_url
where storage_path is null;

update public.payment_proofs
set file_name = split_part(image_url, '/', array_length(string_to_array(image_url, '/'), 1))
where file_name is null;

update public.payment_proofs
set mime_type = 'application/octet-stream'
where mime_type is null;

update public.payment_proofs
set file_size = 0
where file_size is null;

alter table public.payment_proofs
  alter column storage_path set not null;

alter table public.payment_proofs
  alter column file_name set not null;

alter table public.payment_proofs
  alter column mime_type set not null;

alter table public.payment_proofs
  alter column file_size set not null;

alter table public.payment_proofs
  add constraint payment_proofs_file_size_valid
  check (file_size >= 0);

-- ============================================================
-- ENGAGEMENT / ANALYTICS
-- ============================================================

alter table public.product_views
  rename column viewed_at to created_at;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

alter table public.notifications
  add column if not exists customer_id uuid references public.customer_profiles(id) on delete cascade;

alter table public.notifications
  add column if not exists admin_id uuid references public.admin_users(id) on delete cascade;

alter table public.notifications
  add column if not exists title text;

alter table public.notifications
  add column if not exists message text;

alter table public.notifications
  add column if not exists notification_type text;

alter table public.notifications
  add column if not exists reference_type text;

alter table public.notifications
  add column if not exists reference_id uuid;

-- Keep the existing recipient_type/recipient_id/payload fields during
-- the transition; the domain layer will use the explicit recipient
-- columns above going forward.

-- ============================================================
-- AUDIT LOGS
-- ============================================================

alter table public.audit_logs
  rename column old_value to old_data;

alter table public.audit_logs
  rename column new_value to new_data;

alter table public.audit_logs
  add column if not exists ip_address inet;

-- ============================================================
-- STORAGE POLICY ALIGNMENT
-- ============================================================

drop policy if exists payment_proof_storage_customer_read
on storage.objects;

create policy payment_proof_storage_customer_read
on storage.objects for select to authenticated
using (
  bucket_id = 'payment-proofs'
  and exists (
    select 1
    from public.payment_proofs pp
    join public.payments p on p.id = pp.payment_id
    join public.orders o on o.id = p.order_id
    join public.customer_profiles cp on cp.id = o.customer_id
    where cp.id = auth.uid()
      and (pp.storage_path = name or pp.image_url = name)
      and pp.deleted_at is null
  )
);

drop policy if exists payment_proof_storage_customer_insert
on storage.objects;

create policy payment_proof_storage_customer_insert
on storage.objects for insert to authenticated
with check (
  bucket_id = 'payment-proofs'
  and exists (
    select 1
    from public.payments p
    join public.orders o on o.id = p.order_id
    join public.customer_profiles cp on cp.id = o.customer_id
    where cp.id = auth.uid()
      and split_part(name, '/', 1) = p.id::text
  )
);

-- ============================================================
-- INDEXES
-- ============================================================

create index if not exists products_status_visible_idx
  on public.products(status, is_visible, is_archived);

create index if not exists products_slug_idx
  on public.products(slug);

create index if not exists product_variations_active_idx
  on public.product_variations(product_id, is_active);

create index if not exists cart_items_cart_idx
  on public.cart_items(cart_id);

create index if not exists notifications_customer_idx
  on public.notifications(customer_id, created_at desc);

create index if not exists notifications_admin_idx
  on public.notifications(admin_id, created_at desc);

create index if not exists audit_logs_admin_created
  on public.audit_logs(admin_id, created_at desc);

-- ============================================================
-- HISTORICAL ORDER ITEM INTEGRITY
-- ============================================================
-- product_id may be NULL after product deletion; snapshots preserve history.
-- Variation deletion is likewise non-destructive to historical order rows.
alter table public.order_items
  drop constraint if exists order_items_variation_id_fkey;

alter table public.order_items
  add constraint order_items_variation_id_fkey
  foreign key (variation_id) references public.product_variations(id) on delete set null;

-- End of schema alignment migration.
