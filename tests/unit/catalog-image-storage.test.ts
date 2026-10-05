import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const sql = readFileSync(join(root, "supabase/migrations/0010_catalog_image_storage_foundation.sql"), "utf8");
const storage = readFileSync(join(root, "src/lib/storage/product-image.ts"), "utf8");

test("product image bucket is public and constrained", () => {
  assert.match(sql, /'product-images'/);
  assert.match(sql, /'image\\/jpeg','image\\/png','image\\/webp'/);
  assert.match(sql, /5242880/);
});
test("only admins can mutate product image storage", () => {
  assert.match(sql, /public\\.is_admin\\(auth\\.uid\\(\\)\\)/);
  assert.match(storage, /requireAdmin/);
});
test("image paths are product-scoped", () => {
  assert.match(storage, /productId + "\/" + imageId/);
  assert.match(sql, /split_part/);
});
test("database image rows use the admin RPC", () => {
  assert.match(sql, /admin_add_product_image/);
  assert.match(storage, /admin_add_product_image/);
});
test("invalid images are rejected before upload", () => {
  assert.match(storage, /ALLOWED_TYPES/);
  assert.match(storage, /MAX_BYTES/);
});
