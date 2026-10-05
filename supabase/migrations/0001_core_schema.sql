-- Rushayat V1 core schema
-- Authority: planning/02-ARCHITECTURE-DATABASE-SPEC.md
-- Derived detail: planning/rushayat-database-schema.md
-- This migration establishes identity, catalog, constraints, indexes and first-layer RLS.

create extension if not exists pgcrypto;

create type public.admin_role as enum ('OWNER','ADMIN','STAFF');
create type public.product_availability as enum ('AVAILABLE','UNAVAILABLE','REQUESTABLE');

create table public.admin_users (
  id uuid primary key references auth.users(id) on delete restrict,
  full_name text not null,
  email text not null unique,
  role public.admin_role not null default 'ADMIN',
  is_active boolean not null default true,
  totp_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.admin_users(id) on delete cascade,
  session_token_hash text,
  device_info text,
  browser text,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  parent_id uuid references public.categories(id) on delete set null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_nonempty check (length(trim(name)) > 0),
  constraint categories_slug_nonempty check (length(trim(slug)) > 0)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null default '',
  has_variations boolean not null default false,
  base_price numeric(12,2) not null default 0,
  sale_price numeric(12,2),
  stock_quantity integer,
  low_stock_threshold integer,
  availability_status public.product_availability not null default 'AVAILABLE',
  view_count bigint not null default 0,
  love_count bigint not null default 40,
  purchase_count bigint not null default 0,
  request_count bigint not null default 0,
  is_archived boolean not null default false,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_nonempty check (length(trim(name)) > 0),
  constraint products_price_nonnegative check (base_price >= 0 and (sale_price is null or sale_price >= 0)),
  constraint products_stock_valid check (stock_quantity is null or stock_quantity >= 0),
  constraint products_low_stock_valid check (low_stock_threshold is null or low_stock_threshold >= 0),
  constraint products_variation_stock_rule check (has_variations = true or stock_quantity is not null)
);

create table public.product_variations (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  label text not null,
  color text,
  size text,
  price numeric(12,2) not null,
  stock_quantity integer not null default 0,
  low_stock_threshold integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint product_variations_price_nonnegative check (price >= 0),
  constraint product_variations_stock_valid check (stock_quantity >= 0),
  constraint product_variations_low_stock_valid check (low_stock_threshold is null or low_stock_threshold >= 0)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  variation_id uuid references public.product_variations(id) on delete set null,
  image_url text not null,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = p_user_id and is_active = true
  );
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;

create or replace function public.is_owner(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = p_user_id
      and role = 'OWNER'
      and is_active = true
  );
$$;

revoke all on function public.is_owner(uuid) from public;
grant execute on function public.is_owner(uuid) to authenticated;

create trigger admin_users_updated_at
before update on public.admin_users
for each row execute function public.set_updated_at();

create trigger customer_profiles_updated_at
before update on public.customer_profiles
for each row execute function public.set_updated_at();

create trigger categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

create trigger products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create trigger product_variations_updated_at
before update on public.product_variations
for each row execute function public.set_updated_at();

alter table public.admin_users enable row level security;
alter table public.admin_sessions enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variations enable row level security;
alter table public.product_images enable row level security;

create policy admin_users_self_select
on public.admin_users for select to authenticated
using (id = auth.uid() or public.is_admin());

create policy admin_users_owner_write
on public.admin_users for all to authenticated
using (public.is_owner())
with check (public.is_owner());

create policy admin_sessions_self_read
on public.admin_sessions for select to authenticated
using (admin_id = auth.uid());

create policy admin_sessions_admin_manage
on public.admin_sessions for all to authenticated
using (admin_id = auth.uid() or public.is_admin())
with check (admin_id = auth.uid() or public.is_admin());

create policy customer_profiles_self_read
on public.customer_profiles for select to authenticated
using (id = auth.uid());

create policy customer_profiles_self_insert
on public.customer_profiles for insert to authenticated
with check (id = auth.uid());

create policy customer_profiles_self_update
on public.customer_profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

create policy customer_profiles_admin
on public.customer_profiles for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy categories_public_read
on public.categories for select
using (is_active = true);

create policy categories_admin_write
on public.categories for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy products_public_read
on public.products for select
using (is_visible = true and is_archived = false);

create policy products_admin_write
on public.products for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy variations_public_read
on public.product_variations for select
using (
  is_active = true
  and exists (
    select 1 from public.products p
    where p.id = product_id
      and p.is_visible = true
      and p.is_archived = false
  )
);

create policy variations_admin_write
on public.product_variations for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy product_images_public_read
on public.product_images for select
using (
  exists (
    select 1 from public.products p
    where p.id = product_id
      and p.is_visible = true
      and p.is_archived = false
  )
);

create policy product_images_admin_write
on public.product_images for all to authenticated
using (public.is_admin())
with check (public.is_admin());

create index products_category_idx on public.products(category_id);
create index products_visible_idx on public.products(is_visible, is_archived);
create index product_variations_product_idx on public.product_variations(product_id);
create index product_images_product_idx on public.product_images(product_id, sort_order);
create index customer_profiles_created_at_idx on public.customer_profiles(created_at);
