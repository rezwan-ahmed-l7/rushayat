import assert from "node:assert/strict";
import test from "node:test";

function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

test("customer auth accepts same-origin relative paths", () => {
  assert.equal(safeNextPath("/account"), "/account");
  assert.equal(safeNextPath("/cart?from=login"), "/cart?from=login");
});

test("customer auth rejects open redirects", () => {
  assert.equal(safeNextPath("https://example.com"), "/");
  assert.equal(safeNextPath("//example.com"), "/");
  assert.equal(safeNextPath(""), "/");
  assert.equal(safeNextPath(null), "/");
});

test("guest checkout remains the default fallback", () => {
  assert.equal(safeNextPath(undefined), "/");
});
