import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const source = readFileSync(join(root, "src/lib/bargain/server.ts"), "utf8");

test("bargain is customer-scoped through authenticated ownership", () => {
  assert.match(source, /getAuthenticatedUser\(\)/);
  assert.match(source, /eq\("customer_id", user\.id\)/);
});

test("customer cannot submit an offer without an active bargain setting", () => {
  assert.match(source, /!settings\?\.is_enabled/);
  assert.match(source, /starts_at/);
  assert.match(source, /ends_at/);
});

test("client cannot supply campaign discount limits", () => {
  assert.doesNotMatch(source, /input\.maximumDiscountAmount/);
  assert.doesNotMatch(source, /input\.discount/);
});

test("only one pending/countered offer is allowed in a context", () => {
  assert.match(source, /in\("status", \["PENDING", "COUNTERED"\]\)/);
});
