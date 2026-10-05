/**
 * Authorization policy tests.
 *
 * The Rushayat Social Settings feature relies on database-level
 * Row Level Security (RLS) for the security boundary. This file
 * asserts the *static* shape of that policy as expressed in
 * `supabase/migrations/0005_social_settings.sql`.
 *
 * IMPORTANT: These tests do NOT talk to a live database. They
 * verify that the migration:
 *
 *   - grants SELECT to anon + authenticated (public storefront read);
 *   - does NOT grant INSERT/UPDATE/DELETE to anon or non-admin
 *     authenticated users (public users must not be able to write);
 *   - grants UPDATE/INSERT only to authenticated users that pass
 *     `public.is_admin()`;
 *   - grants DELETE only to `public.is_owner()` (out of scope for
 *     the public storefront, kept owner-only).
 *
 * Once a live Supabase environment is connected, the same expectations
 * should be re-verified end-to-end against the real database as part of
 * the broader authorization / RLS migration verification (see
 * planning/07-PRE-P0-CLEANUP-PHASE-1-REPORT.md).
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const migrationPath = join(
  __dirname,
  "..",
  "..",
  "supabase",
  "migrations",
  "0005_social_settings.sql",
);
const migration = readFileSync(migrationPath, "utf8");

test("migration enables RLS on social_settings", () => {
  assert.match(
    migration,
    /alter table public\.social_settings enable row level security/i,
    "RLS must be enabled on public.social_settings",
  );
});

test("migration grants public SELECT on social_settings", () => {
  assert.match(
    migration,
    /social_settings_public_read[\s\S]+for select\s+to\s+anon,\s*authenticated/i,
    "Public (anon + authenticated) must be able to SELECT the singleton",
  );
});

test("migration does NOT let public users INSERT/UPDATE/DELETE", () => {
  // The explicit deny is implicit: only policies written on the
  // table grant permissions; any verb without a matching policy
  // is denied. Verify no INSERT/UPDATE/DELETE policy exists for
  // the public role.
  assert.doesNotMatch(
    migration,
    /social_settings_[\w_]+\s+on\s+public\.social_settings\s+for\s+insert\s+to\s+(anon|public)\b/i,
  );
  assert.doesNotMatch(
    migration,
    /social_settings_[\w_]+\s+on\s+public\.social_settings\s+for\s+update\s+to\s+(anon|public)\b/i,
  );
  assert.doesNotMatch(
    migration,
    /social_settings_[\w_]+\s+on\s+public\.social_settings\s+for\s+delete\s+to\s+(anon|public)\b/i,
  );
});

test("migration uses is_admin() for admin UPDATE policy", () => {
  // The admin update policy should depend on is_admin(); any
  // weaker predicate (e.g. user_metadata) is forbidden by the
  // spec.
  assert.match(
    migration,
    /social_settings_admin_write[\s\S]+for update\s+to\s+authenticated[\s\S]+is_admin\(\)/i,
    "UPDATE on social_settings must be gated by public.is_admin()",
  );
});

test("migration does NOT trust user_metadata for authorization", () => {
  assert.doesNotMatch(
    migration,
    /auth\.user_metadata|user_metadata/i,
    "Authorization must not consult user_metadata",
  );
});

test("migration uses the existing is_admin() security-definer helper", () => {
  // The helper is defined in 0001_core_schema.sql. We don't reach
  // into that file here — instead we verify the policy refers to
  // it by name so any rename in core will surface as a test
  // failure.
  assert.match(
    migration,
    /public\.is_admin\(\)/,
    "Policy must reference public.is_admin()",
  );
});

test("migration seeds the singleton so admins can UPDATE without INSERT", () => {
  assert.match(
    migration,
    /insert into public\.social_settings\s*\(\s*id\s*\)\s*values\s*\(\s*1\s*\)/i,
    "Seed row (id=1) must exist so admins only need UPDATE access",
  );
});

test("migration exposes whatsapp_phone as TEXT for the phone input", () => {
  // Admin enters a phone number, not a URL — store the canonical
  // 13-digit number rather than a constructed wa.me URL.
  assert.match(
    migration,
    /whatsapp_phone\s+text/i,
    "whatsapp_phone must be a text column (no constructed URL)",
  );
});

test("data-access service performs auth check at the database level", () => {
  // Static check that the data-access layer does NOT bypass RLS
  // by using service_role. We do that by inspecting the source —
  // there is no `service_role` or `SUPABASE_SECRET_KEY` reference.
  const serviceSrc = readFileSync(
    join(
      __dirname,
      "..",
      "..",
      "src",
      "lib",
      "services",
      "social-settings.ts",
    ),
    "utf8",
  );
  assert.doesNotMatch(
    serviceSrc,
    /SUPABASE_SECRET_KEY|service_role/i,
    "Browser/server boundary must not use service_role / secret key",
  );
});