import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

test("cart data layer never selects exact stock", () => {
  const source = read("src/lib/cart/server.ts");
  assert.doesNotMatch(source, /stock_quantity|low_stock_threshold/);
});

test("cart validates availability and variation ownership before mutation", () => {
  const source = read("src/lib/cart/server.ts");
  assert.match(source, /availability_status !== "AVAILABLE"/);
  assert.match(source, /\.eq\("product_id", input\.productId\)/);
  assert.match(source, /variation\.availability !== "AVAILABLE"/);
});

test("cart calculates price from server-read catalog data", () => {
  const source = read("src/lib/cart/server.ts");
  assert.match(source, /currentPrice\(product, variation\)/);
  assert.match(source, /unit_price_snapshot: unitPrice/);
});

test("cart is customer-scoped through Supabase Auth", () => {
  const source = read("src/lib/cart/server.ts");
  assert.match(source, /getAuthenticatedUser\(\)/);
  assert.match(source, /eq\("customer_id", user\.id\)/);
});
