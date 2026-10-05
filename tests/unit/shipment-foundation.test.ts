import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd());
const migration = readFileSync(join(root, "supabase/migrations/0008_shipment_foundation.sql"), "utf8");
const server = readFileSync(join(root, "src/lib/shipment/server.ts"), "utf8");

test("shipment mutations are admin-only", () => {
  assert.match(migration, /public\.is_admin\(auth\.uid\(\)\)/);
  assert.match(migration, /revoke insert, update, delete on public\.shipments from authenticated/);
  assert.match(server, /requireAdmin/);
});
test("shipment uses manual CarryBee data", () => {
  assert.match(migration, /'CarryBee'/);
  assert.match(migration, /delivery_charge/);
  assert.match(server, /deliveryCharge/);
});
test("status transitions are database validated", () => {
  assert.match(migration, /Invalid shipment status transition/);
  assert.match(migration, /OUT_FOR_DELIVERY/);
  assert.match(migration, /RETURNED/);
});
test("shipment changes are audited", () => {
  assert.match(migration, /SHIPMENT_CREATED/);
  assert.match(migration, /SHIPMENT_UPDATED/);
  assert.match(migration, /public\.audit_logs/);
});
test("no CarryBee API dependency is introduced", () => {
  assert.doesNotMatch(server, /CARRYBEE_API|CARRYBEE_TOKEN|fetch\(/);
});
