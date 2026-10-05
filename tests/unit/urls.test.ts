/**
 * Unit tests for the URL validator used by Facebook & Instagram.
 *
 * The same helper backs both channels, so we test the shared
 * behaviour once and call out any per-channel expectations.
 *
 *   - valid HTTPS URL → ok
 *   - valid HTTP URL  → ok
 *   - malformed URL   → not ok
 *   - javascript: URL → not ok
 *   - data: URL       → not ok
 *   - vbscript: URL   → not ok
 *
 * See `src/lib/social/normalize.ts` for the rules.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { validateHttpUrl } from "../../src/lib/social/normalize.ts";

test("valid HTTPS URL accepted", () => {
  const r = validateHttpUrl("https://www.facebook.com/rushayat");
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.value, "https://www.facebook.com/rushayat");
});

test("valid HTTP URL accepted", () => {
  const r = validateHttpUrl("http://example.com/page");
  assert.equal(r.ok, true);
});

test("valid Instagram URL accepted", () => {
  const r = validateHttpUrl("https://www.instagram.com/rushayat_official");
  assert.equal(r.ok, true);
});

test("malformed URL rejected", () => {
  const r = validateHttpUrl("not a url");
  assert.equal(r.ok, false);
});

test("javascript: scheme rejected", () => {
  const r = validateHttpUrl("javascript:alert(1)");
  assert.equal(r.ok, false);
});

test("data: scheme rejected", () => {
  const r = validateHttpUrl("data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==");
  assert.equal(r.ok, false);
});

test("vbscript: scheme rejected", () => {
  const r = validateHttpUrl("vbscript:msgbox(\"x\")");
  assert.equal(r.ok, false);
});

test("file: scheme rejected", () => {
  const r = validateHttpUrl("file:///etc/passwd");
  assert.equal(r.ok, false);
});

test("ftp: scheme rejected", () => {
  const r = validateHttpUrl("ftp://example.com/file");
  assert.equal(r.ok, false);
});

test("empty string rejected", () => {
  const r = validateHttpUrl("");
  assert.equal(r.ok, false);
});

test("whitespace-only string rejected", () => {
  const r = validateHttpUrl("   ");
  assert.equal(r.ok, false);
});

test("non-string input rejected", () => {
  const r = validateHttpUrl(undefined);
  assert.equal(r.ok, false);
});

test("URL with leading whitespace is trimmed", () => {
  const r = validateHttpUrl("  https://www.facebook.com/rushayat  ");
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.value, "https://www.facebook.com/rushayat");
});

test("URL exceeding max length rejected", () => {
  const huge = "https://example.com/" + "a".repeat(2050);
  const r = validateHttpUrl(huge);
  assert.equal(r.ok, false);
});

test("URL with scheme-relative path rejected", () => {
  // //example.com is not a valid http(s) URL with a scheme
  const r = validateHttpUrl("//example.com/page");
  assert.equal(r.ok, false);
});

test("URL with uppercase scheme rejected", () => {
  // URL parser lowercases schemes, but a hand-crafted 'JavaScript:'
  // is still rejected because the scheme check is post-parse.
  const r = validateHttpUrl("JavaScript:alert(1)");
  assert.equal(r.ok, false);
});