import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const layout = readFileSync(join(root, "src/app/admin/layout.tsx"), "utf8");
const dashboard = readFileSync(join(root, "src/lib/admin/dashboard.ts"), "utf8");

test("admin routes use server-side authorization", () => {
  assert.match(layout, /requireAdmin/);
  assert.match(layout, /redirect\("\/"\)/);
});
test("dashboard reads operational data", () => {
  assert.match(dashboard, /from\("orders"\)/);
  assert.match(dashboard, /from\("payments"\)/);
  assert.match(dashboard, /from\("shipments"\)/);
  assert.match(dashboard, /from\("offers"\)/);
});
test("dashboard contains no mock metrics", () => {
  assert.doesNotMatch(dashboard, /mock|demo|sample/i);
});
test("future admin sections are not dead links", () => {
  assert.match(layout, /aria-disabled="true"/);
});
