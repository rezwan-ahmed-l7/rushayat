/**
 * Phase 4A database security-boundary tests.
 *
 * Static preflight only: no live Supabase project is required.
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
  "0006_phase4_security_boundaries.sql",
);
const migration = readFileSync(migrationPath, "utf8");

test("exact product stock is revoked from storefront roles", () => {
  assert.match(
    migration,
    /revokes+selects*(s*stock_quantitys*)s+ons+public.productss+froms+anon,s*authenticated/i,
  );
});

test("exact variation stock is revoked from storefront roles", () => {
  assert.match(
    migration,
    /revokes+selects*(s*stock_quantitys*)s+ons+public.product_variationss+froms+anon,s*authenticated/i,
  );
});

test("customer direct payment insertion is removed", () => {
  assert.match(
    migration,
    /drops+policys+ifs+existss+payments_customer_inserts+ons+public.payments/i,
  );
});

test("messages are append-only for admin operations", () => {
  assert.match(
    migration,
    /drops+policys+ifs+existss+messages_admins+ons+public.messages/i,
  );
  assert.match(
    migration,
    /creates+policys+messages_admin_insert[sS]+fors+insert/i,
  );
  assert.doesNotMatch(
    migration,
    /creates+policys+messages_admin[sS]+fors+all/i,
  );
});

test("stock decrement is atomic and quantity-guarded", () => {
  assert.match(
    migration,
    /updates+public.products[sS]+stock_quantitys*=s*stock_quantitys*-s*p_quantity[sS]+stock_quantitys*>=s*p_quantity/i,
  );
  assert.match(
    migration,
    /updates+public.product_variations[sS]+stock_quantitys*=s*v.stock_quantitys*-s*p_quantity[sS]+v.stock_quantitys*>=s*p_quantity/i,
  );
});

test("stock functions reject unauthenticated callers", () => {
  const matches = migration.match(/ifs+auth.uid()s+iss+null/gi) ?? [];
  assert.equal(matches.length, 2);
});

test("stock functions do not accept financial values", () => {
  assert.doesNotMatch(
    migration,
    /decrement_(?:product|variation)_stock[sS]{0,500}(?:price|discount|amount|delivery|payment)/i,
  );
});

test("stock functions use a fixed search path and restricted execute grants", () => {
  assert.equal(
    (migration.match(/sets+search_paths*=s*public/gi) ?? []).length,
    2,
  );
  assert.equal(
    (migration.match(/revokes+alls+ons+functions+public.decrement_/gi) ?? []).length,
    2,
  );
});
