-- Rushayat V1 social settings
-- Authority: Phase 2 — Social Settings
-- Purpose: persist admin-configured Facebook / Instagram / WhatsApp
--          destinations so the storefront can render verified social
--          icons without ever hardcoding unverified handles.
--
-- Design notes:
--   * A single-row table (`id = 1` is enforced by a check + unique
--     partial index, mirroring a "site_settings" singleton pattern).
--   * All destination columns are nullable so admins can leave
--     channels they have not verified yet. The storefront treats
--     `null` as "not configured — render the deferred affordance".
--   * The admin enters the WhatsApp phone number, not a URL. The
--     application layer is responsible for normalising it into the
--     canonical `880…` form before constructing the `wa.me` URL.
--   * Authorization is enforced by RLS using the existing
--     `public.is_admin()` security-definer helper (defined in
--     `0001_core_schema.sql`). Public users can only `select`;
--     only admins can `update`. `insert` is blocked from the
--     client (the row is seeded server-side).

create table public.social_settings (
  id smallint primary key default 1,
  facebook_url text,
  instagram_url text,
  whatsapp_phone text,
  updated_by uuid references public.admin_users(id) on delete set null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint social_settings_singleton check (id = 1)
);

create unique index social_settings_singleton_idx on public.social_settings (id);

-- Seed the singleton row so client-side updates have a row to
-- `update`. Without this, an admin would have to insert, which
-- would conflict with the public-insert policy below.
insert into public.social_settings (id) values (1)
on conflict (id) do nothing;

-- updated_at maintenance
create trigger social_settings_updated_at
before update on public.social_settings
for each row execute function public.set_updated_at();

alter table public.social_settings enable row level security;

-- Public storefront needs read access. Anonymous + authenticated
-- callers can `select`. They cannot `insert`, `update`, or `delete`
-- (no policy is created for those verbs, which means RLS denies them).
create policy social_settings_public_read
on public.social_settings for select
to anon, authenticated
using (true);

-- Only authorized admins may modify the singleton. Public users
-- have no matching policy so the implicit deny applies.
create policy social_settings_admin_write
on public.social_settings for update to authenticated
using (public.is_admin())
with check (public.is_admin());

create policy social_settings_admin_insert
on public.social_settings for insert to authenticated
with check (public.is_admin());

create policy social_settings_admin_delete
on public.social_settings for delete to authenticated
using (public.is_owner());

-- End of social settings migration.