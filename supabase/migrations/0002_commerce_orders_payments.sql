-- Rushayat V1 commerce, conversation, payment, delivery and engagement tables
create type public.order_context_status as enum ('ACTIVE','FINALIZED','CANCELLED','EXPIRED');
create type public.order_status as enum ('PAYMENT_PENDING','PROCESSING','PACKED','SHIPPED','OUT_FOR_DELIVERY','DELIVERED','CANCELLED');
create type public.sender_type as enum ('CUSTOMER','ADMIN','SYSTEM');
create type public.offer_status as enum ('PENDING','COUNTERED','ACCEPTED','REJECTED','EXPIRED');
create type public.product_request_status as enum ('REQUESTED','ACCEPTED','REJECTED');
create type public.payment_method as enum ('BKASH','COD');
create type public.payment_purpose as enum ('FULL_ORDER','DELIVERY_ADVANCE','PRODUCT_COD_REMAINDER');
create type public.payment_status as enum ('NOT_REQUIRED','PENDING','SUBMITTED','VERIFIED','REJECTED');
create type public.shipment_status as enum ('NOT_SHIPPED','SHIPPED','OUT_FOR_DELIVERY','DELIVERED','FAILED','RETURNED');
create type public.recipient_type as enum ('ADMIN','CUSTOMER');

create table public.conversations (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references public.customer_profiles(id) on delete cascade,
 is_active boolean not null default true,
 customer_access_expires_at timestamptz,
 admin_retention_until timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index conversations_one_active_per_customer on public.conversations(customer_id) where is_active=true;

create table public.order_contexts (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.conversations(id) on delete restrict,
 status public.order_context_status not null default 'ACTIVE',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 closed_at timestamptz
);
create unique index order_contexts_one_active_per_conversation on public.order_contexts(conversation_id) where status='ACTIVE';

create table public.carts (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null unique references public.customer_profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.cart_items (
 id uuid primary key default gen_random_uuid(),
 cart_id uuid not null references public.carts(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete restrict,
 variation_id uuid references public.product_variations(id) on delete restrict,
 quantity integer not null check(quantity>0),
 added_at timestamptz not null default now()
);
create unique index cart_items_unique_product_variant on public.cart_items(cart_id,product_id,coalesce(variation_id,'00000000-0000-0000-0000-000000000000'::uuid));

create table public.messages (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.conversations(id) on delete restrict,
 order_context_id uuid references public.order_contexts(id) on delete set null,
 sender_type public.sender_type not null,
 sender_id uuid references public.admin_users(id) on delete set null,
 content text not null check(length(trim(content))>0),
 created_at timestamptz not null default now(),
 check((sender_type='ADMIN' and sender_id is not null) or (sender_type in ('CUSTOMER','SYSTEM') and sender_id is null))
);

create table public.bargain_settings (
 id uuid primary key default gen_random_uuid(),
 is_enabled boolean not null default false,
 minimum_cart_value numeric(12,2) not null default 0 check(minimum_cart_value>=0),
 maximum_discount_amount numeric(12,2) not null default 0 check(maximum_discount_amount>=0),
 starts_at timestamptz,
 ends_at timestamptz,
 created_by uuid not null references public.admin_users(id) on delete restrict,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(ends_at is null or starts_at is null or ends_at>starts_at)
);
create table public.offers (
 id uuid primary key default gen_random_uuid(),
 order_context_id uuid not null references public.order_contexts(id) on delete restrict,
 campaign_id uuid references public.bargain_settings(id) on delete set null,
 offered_amount numeric(12,2) not null check(offered_amount>=0),
 countered_amount numeric(12,2) check(countered_amount is null or countered_amount>=0),
 status public.offer_status not null default 'PENDING',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.product_requests (
 id uuid primary key default gen_random_uuid(),
 order_context_id uuid not null references public.order_contexts(id) on delete restrict,
 product_id uuid references public.products(id) on delete set null,
 description text,
 quantity integer not null check(quantity>0),
 status public.product_request_status not null default 'REQUESTED',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(product_id is not null or length(trim(coalesce(description,'')))>0)
);

create table public.orders (
 id uuid primary key default gen_random_uuid(),
 order_number text not null unique,
 customer_id uuid not null references public.customer_profiles(id) on delete restrict,
 order_context_id uuid not null unique references public.order_contexts(id) on delete restrict,
 status public.order_status not null default 'PAYMENT_PENDING',
 subtotal_amount numeric(12,2) not null check(subtotal_amount>=0),
 bargain_discount_amount numeric(12,2) not null default 0 check(bargain_discount_amount>=0),
 delivery_charge_amount numeric(12,2) not null check(delivery_charge_amount>=0),
 final_amount numeric(12,2) not null check(final_amount>=0),
 no_return_acknowledged_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(bargain_discount_amount<=subtotal_amount),
 check(final_amount=subtotal_amount-bargain_discount_amount+delivery_charge_amount)
);
create table public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete restrict,
 product_id uuid not null references public.products(id) on delete restrict,
 variation_id uuid references public.product_variations(id) on delete restrict,
 product_name_snapshot text not null,
 variation_name_snapshot text,
 unit_price numeric(12,2) not null check(unit_price>=0),
 quantity integer not null check(quantity>0),
 discount_amount numeric(12,2) not null default 0 check(discount_amount>=0),
 final_item_amount numeric(12,2) not null check(final_item_amount>=0),
 created_at timestamptz not null default now(),
 check(discount_amount<=unit_price*quantity),
 check(final_item_amount=unit_price*quantity-discount_amount)
);

create table public.payments (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete restrict,
 payment_method public.payment_method not null,
 payment_purpose public.payment_purpose not null,
 payment_status public.payment_status not null default 'PENDING',
 expected_amount numeric(12,2) not null check(expected_amount>=0),
 paid_amount numeric(12,2) not null default 0 check(paid_amount>=0),
 transaction_id text,
 sender_bkash_number text,
 verified_by uuid references public.admin_users(id) on delete set null,
 verified_at timestamptz,
 rejection_reason text,
 attempt_number integer not null default 1 check(attempt_number>0),
 supersedes_payment_id uuid references public.payments(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check(payment_method='COD' or payment_status in ('PENDING','NOT_REQUIRED') or (transaction_id is not null and sender_bkash_number is not null)),
 check(payment_status<>'VERIFIED' or (verified_by is not null and verified_at is not null)),
 check(payment_status<>'REJECTED' or length(trim(coalesce(rejection_reason,'')))>0)
);
create unique index payments_order_purpose_attempt on public.payments(order_id,payment_purpose,attempt_number);
create table public.payment_proofs (
 id uuid primary key default gen_random_uuid(),
 payment_id uuid not null references public.payments(id) on delete restrict,
 image_url text not null,
 uploaded_at timestamptz not null default now(),
 expires_at timestamptz not null default(now()+interval '2 months')
);

create table public.customer_addresses (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references public.customer_profiles(id) on delete cascade,
 label text,
 recipient_name text not null,
 phone text not null,
 division text not null,
 district text not null,
 area text not null,
 full_address text not null,
 landmark text,
 latitude numeric(9,6),
 longitude numeric(9,6),
 is_default boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 check((latitude is null and longitude is null) or (latitude is not null and longitude is not null))
);
create unique index customer_addresses_one_default on public.customer_addresses(customer_id) where is_default=true;

create table public.delivery_addresses (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null unique references public.orders(id) on delete restrict,
 recipient_name text not null,
 phone text not null,
 division text not null,
 district text not null,
 area text not null,
 full_address text not null,
 landmark text,
 latitude numeric(9,6),
 longitude numeric(9,6),
 created_at timestamptz not null default now(),
 check((latitude is null and longitude is null) or (latitude is not null and longitude is not null))
);
create table public.shipments (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null unique references public.orders(id) on delete restrict,
 courier text not null default 'CarryBee',
 consignment_id text,
 delivery_charge numeric(12,2) not null check(delivery_charge>=0),
 shipment_status public.shipment_status not null default 'NOT_SHIPPED',
 shipped_at timestamptz,
 delivered_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);

create table public.product_loves (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 customer_id uuid not null references public.customer_profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(product_id,customer_id)
);
create table public.wishlist_items (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 customer_id uuid not null references public.customer_profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(product_id,customer_id)
);
create table public.product_feedback (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete restrict,
 customer_id uuid not null references public.customer_profiles(id) on delete restrict,
 feedback_text text not null,
 created_at timestamptz not null default now()
);
create table public.product_views (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.products(id) on delete cascade,
 customer_id uuid references public.customer_profiles(id) on delete set null,
 viewed_at timestamptz not null default now()
);
create table public.search_events (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid references public.customer_profiles(id) on delete set null,
 search_query text not null check(length(trim(search_query))>0),
 created_at timestamptz not null default now()
);

create table public.notifications (
 id uuid primary key default gen_random_uuid(),
 recipient_type public.recipient_type not null,
 recipient_id uuid not null,
 type text not null,
 payload jsonb not null default '{}'::jsonb,
 is_read boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.audit_logs (
 id uuid primary key default gen_random_uuid(),
 admin_id uuid not null references public.admin_users(id) on delete restrict,
 action text not null,
 entity_type text not null,
 entity_id uuid,
 old_value jsonb,
 new_value jsonb,
 created_at timestamptz not null default now()
);

create index messages_conversation_created on public.messages(conversation_id,created_at);
create index orders_customer_created on public.orders(customer_id,created_at desc);
create index orders_status_created on public.orders(status,created_at desc);
create index order_items_order on public.order_items(order_id);
create index payments_order_created on public.payments(order_id,created_at desc);
create index payments_status_created on public.payments(payment_status,created_at desc);
create index customer_addresses_customer on public.customer_addresses(customer_id);
create index shipments_status_created on public.shipments(shipment_status,created_at desc);
create index product_views_product_time on public.product_views(product_id,viewed_at desc);
create index product_views_customer_time on public.product_views(customer_id,viewed_at desc);
create index search_events_customer_time on public.search_events(customer_id,created_at desc);
create index notifications_recipient_unread on public.notifications(recipient_type,recipient_id,is_read,created_at desc);
create index audit_logs_entity on public.audit_logs(entity_type,entity_id,created_at desc);

create trigger conversations_updated_at before update on public.conversations for each row execute function public.set_updated_at();
create trigger order_contexts_updated_at before update on public.order_contexts for each row execute function public.set_updated_at();
create trigger carts_updated_at before update on public.carts for each row execute function public.set_updated_at();
create trigger offers_updated_at before update on public.offers for each row execute function public.set_updated_at();
create trigger product_requests_updated_at before update on public.product_requests for each row execute function public.set_updated_at();
create trigger orders_updated_at before update on public.orders for each row execute function public.set_updated_at();
create trigger payments_updated_at before update on public.payments for each row execute function public.set_updated_at();
create trigger customer_addresses_updated_at before update on public.customer_addresses for each row execute function public.set_updated_at();
create trigger shipments_updated_at before update on public.shipments for each row execute function public.set_updated_at();

alter table public.conversations enable row level security;
alter table public.order_contexts enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.messages enable row level security;
alter table public.bargain_settings enable row level security;
alter table public.offers enable row level security;
alter table public.product_requests enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.payment_proofs enable row level security;
alter table public.customer_addresses enable row level security;
alter table public.delivery_addresses enable row level security;
alter table public.shipments enable row level security;
alter table public.product_loves enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.product_feedback enable row level security;
alter table public.product_views enable row level security;
alter table public.search_events enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

create policy conversations_customer_select on public.conversations for select to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy conversations_customer_insert on public.conversations for insert to authenticated with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy conversations_admin on public.conversations for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy context_customer_select on public.order_contexts for select to authenticated using(conversation_id in(select c.id from public.conversations c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy context_customer_insert on public.order_contexts for insert to authenticated with check(conversation_id in(select c.id from public.conversations c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy context_admin on public.order_contexts for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy carts_customer on public.carts for all to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid())) with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy cart_items_customer on public.cart_items for all to authenticated using(cart_id in(select c.id from public.carts c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid())) with check(cart_id in(select c.id from public.carts c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy carts_admin on public.carts for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy cart_items_admin on public.cart_items for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy messages_customer_select on public.messages for select to authenticated using(conversation_id in(select c.id from public.conversations c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy messages_customer_insert on public.messages for insert to authenticated with check(sender_type='CUSTOMER' and sender_id is null and conversation_id in(select c.id from public.conversations c join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy messages_admin on public.messages for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy offers_customer_select on public.offers for select to authenticated using(order_context_id in(select oc.id from public.order_contexts oc join public.conversations c on c.id=oc.conversation_id join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy offers_customer_insert on public.offers for insert to authenticated with check(order_context_id in(select oc.id from public.order_contexts oc join public.conversations c on c.id=oc.conversation_id join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy offers_admin on public.offers for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy requests_customer_select on public.product_requests for select to authenticated using(order_context_id in(select oc.id from public.order_contexts oc join public.conversations c on c.id=oc.conversation_id join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy requests_customer_insert on public.product_requests for insert to authenticated with check(order_context_id in(select oc.id from public.order_contexts oc join public.conversations c on c.id=oc.conversation_id join public.customer_profiles cp on cp.id=c.customer_id where cp.auth_user_id=auth.uid()));
create policy requests_admin on public.product_requests for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy orders_customer_select on public.orders for select to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy orders_admin on public.orders for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy order_items_customer_select on public.order_items for select to authenticated using(order_id in(select o.id from public.orders o join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy order_items_admin on public.order_items for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy payments_customer_select on public.payments for select to authenticated using(order_id in(select o.id from public.orders o join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy payments_customer_insert on public.payments for insert to authenticated with check(order_id in(select o.id from public.orders o join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy payments_admin on public.payments for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy proofs_customer_select on public.payment_proofs for select to authenticated using(payment_id in(select p.id from public.payments p join public.orders o on o.id=p.order_id join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy proofs_customer_insert on public.payment_proofs for insert to authenticated with check(payment_id in(select p.id from public.payments p join public.orders o on o.id=p.order_id join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy proofs_admin on public.payment_proofs for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy addresses_customer on public.customer_addresses for all to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid())) with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy addresses_admin on public.customer_addresses for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy delivery_addresses_customer_select on public.delivery_addresses for select to authenticated using(order_id in(select o.id from public.orders o join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy delivery_addresses_admin on public.delivery_addresses for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy shipments_customer_select on public.shipments for select to authenticated using(order_id in(select o.id from public.orders o join public.customer_profiles cp on cp.id=o.customer_id where cp.auth_user_id=auth.uid()));
create policy shipments_admin on public.shipments for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy loves_customer on public.product_loves for all to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid())) with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy wishlist_customer on public.wishlist_items for all to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid())) with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy feedback_customer_insert on public.product_feedback for insert to authenticated with check(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy feedback_admin on public.product_feedback for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy views_insert on public.product_views for insert to anon,authenticated with check(customer_id is null or customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy views_customer_select on public.product_views for select to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy views_admin on public.product_views for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy searches_insert on public.search_events for insert to anon,authenticated with check(customer_id is null or customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy searches_customer_select on public.search_events for select to authenticated using(customer_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy searches_admin on public.search_events for all to authenticated using(public.is_admin()) with check(public.is_admin());

create policy notifications_customer_select on public.notifications for select to authenticated using(recipient_type='CUSTOMER' and recipient_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy notifications_admin_select on public.notifications for select to authenticated using(recipient_type='ADMIN' and recipient_id=auth.uid());
create policy notifications_admin_insert on public.notifications for insert to authenticated with check(public.is_admin());
create policy notifications_customer_update on public.notifications for update to authenticated using(recipient_type='CUSTOMER' and recipient_id in(select id from public.customer_profiles where auth_user_id=auth.uid())) with check(recipient_type='CUSTOMER' and recipient_id in(select id from public.customer_profiles where auth_user_id=auth.uid()));
create policy audit_admin_select on public.audit_logs for select to authenticated using(public.is_admin());
create policy audit_admin_insert on public.audit_logs for insert to authenticated with check(public.is_admin() and admin_id=auth.uid());

create policy bargain_settings_admin on public.bargain_settings for all to authenticated using(public.is_admin()) with check(public.is_admin());

insert into storage.buckets(id,name,public) values
 ('products','products',true),
 ('product-variations','product-variations',true),
 ('payment-proofs','payment-proofs',false)
on conflict(id) do update set public=excluded.public;

create policy product_storage_public_read on storage.objects for select using(bucket_id in('products','product-variations'));
create policy product_storage_admin_write on storage.objects for all to authenticated using(bucket_id in('products','product-variations') and public.is_admin()) with check(bucket_id in('products','product-variations') and public.is_admin());
create policy payment_proof_storage_admin_read on storage.objects for select to authenticated using(bucket_id='payment-proofs' and public.is_admin());
