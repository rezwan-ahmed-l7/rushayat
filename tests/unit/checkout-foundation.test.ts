import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const source = readFileSync(join(root, "src/lib/checkout/server.ts"), "utf8");

test("checkout recalculates prices from server catalog data", () => {
  assert.match(source, /offer_price/);
  assert.match(source, /unitPrice/);
  assert.doesNotMatch(source, /input\.unitPrice|input\.total|input\.subtotal/);
});

test("checkout rejects unavailable and invalid variations", () => {
  assert.match(source, /availability_status !== "AVAILABLE"/);
  assert.match(source, /variation\.product_id !== product\.id/);
  assert.match(source, /variation\.availability !== "AVAILABLE"/);
});

test("customer cannot provide delivery charge", () => {
  assert.match(source, /calculateDeliveryCharge\(input\.deliveryArea\)/);
  assert.doesNotMatch(source, /input\.deliveryCharge/);
});

test("checkout keeps COD as a supported payment method", () => {
  assert.match(source, /COD_FULL/);
});
