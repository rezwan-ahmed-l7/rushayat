/**
 * Unit tests for the WhatsApp phone-number normaliser.
 *
 * Pure-function module (`@/lib/social/normalize`) — no DB, no DOM,
 * no Next.js imports. Run with Node 22+ built-in test runner:
 *
 *   npm run test:unit
 *
 * See `package.json` for the exact command. Each test asserts one
 * concrete behaviour so a regression points at the exact rule that
 * broke.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeWhatsAppNumber,
  validateWhatsAppNumber,
  buildWhatsAppLink,
} from "../../src/lib/social/normalize.ts";

test("WhatsApp: 01712345678 → 8801712345678", () => {
  assert.equal(normalizeWhatsAppNumber("01712345678"), "8801712345678");
});

test("WhatsApp: +8801712345678 → 8801712345678", () => {
  assert.equal(normalizeWhatsAppNumber("+8801712345678"), "8801712345678");
});

test("WhatsApp: 8801712345678 → 8801712345678", () => {
  assert.equal(normalizeWhatsAppNumber("8801712345678"), "8801712345678");
});

test("WhatsApp: 01712345678 with whitespace + dashes", () => {
  assert.equal(normalizeWhatsAppNumber(" 0171-234-5678 "), "8801712345678");
});

test("WhatsApp: empty string rejected", () => {
  assert.equal(normalizeWhatsAppNumber(""), null);
  assert.equal(normalizeWhatsAppNumber("   "), null);
});

test("WhatsApp: non-string rejected", () => {
  assert.equal(normalizeWhatsAppNumber(undefined), null);
  assert.equal(normalizeWhatsAppNumber(null), null);
  assert.equal(normalizeWhatsAppNumber(123), null);
});

test("WhatsApp: too short (10 digits) rejected", () => {
  const r = validateWhatsAppNumber("0171234567");
  assert.equal(r.ok, false);
  assert.equal(r.normalized, null);
});

test("WhatsApp: too long (14 digits) rejected", () => {
  const r = validateWhatsAppNumber("880171234567890");
  assert.equal(r.ok, false);
  assert.equal(r.normalized, null);
});

test("WhatsApp: contains letters rejected", () => {
  const r = validateWhatsAppNumber("0171abc45678");
  assert.equal(r.ok, false);
  assert.equal(r.normalized, null);
});

test("WhatsApp: foreign country code rejected", () => {
  // Indian country code 91 + 12-digit subscriber number → 13 digits
  // total but does not start with 880.
  const r = validateWhatsAppNumber("919123456789");
  assert.equal(r.ok, false);
});

test("buildWhatsAppLink: produces canonical wa.me URL", () => {
  assert.equal(
    buildWhatsAppLink("01712345678"),
    "https://wa.me/8801712345678",
  );
});

test("buildWhatsAppLink: never includes +", () => {
  const url = buildWhatsAppLink("+8801712345678");
  assert.ok(url !== null);
  assert.ok(!url!.includes("+"), `URL must not contain '+': ${url}`);
});

test("buildWhatsAppLink: returns null on invalid input", () => {
  assert.equal(buildWhatsAppLink("not a number"), null);
  assert.equal(buildWhatsAppLink(""), null);
});

test("WhatsApp: 01345678901 (BD local, 11 digits, leading 0) → 880", () => {
  // 11-digit BD local format starting with 0.
  assert.equal(normalizeWhatsAppNumber("01345678901"), "8801345678901");
});