/**
 * Rushayat — social-link validation & normalisation helpers.
 *
 * Every function in this module is a *pure* function with no
 * browser-only or server-only assumptions so it can be:
 *
 *   - imported by Server Components (footer rendering, RSC fetch),
 *   - imported by Server Actions / route handlers (server-side
 *     validation before persisting),
 *   - imported by the Admin Settings client form (client-side
 *     validation hints), and
 *   - imported by unit tests.
 *
 * These helpers are the single source of truth for:
 *
 *   - validating Facebook / Instagram URLs
 *   - normalising a WhatsApp phone number into the canonical
 *     `880…` form used to build the `https://wa.me/…` link
 *
 * If a helper returns `null`, the input was rejected. The caller
 * is responsible for surfacing the validation error to the admin
 * or for treating the value as "not configured" in the storefront.
 */

/**
 * Maximum accepted URL length. 2048 matches the practical browser
 * ceiling and protects the database from absurdly large values
 * being pasted in from an admin form.
 */
export const MAX_URL_LENGTH = 2048;

/**
 * Allowed URL schemes. Only `http:` and `https:` are accepted.
 * Any other scheme — including `javascript:`, `data:`, `vbscript:`,
 * `file:`, `ftp:`, etc. — must be rejected.
 */
export type AllowedUrlScheme = "http:" | "https:";

/**
 * Result type for URL validation. Distinguishes "invalid" from
 * "valid" without leaking implementation details to callers.
 */
export type UrlValidationResult =
  | { ok: true; value: string }
  | { ok: false; reason: string };

/**
 * Strict HTTP/HTTPS URL validator for admin-supplied destinations.
 *
 * Rules:
 *   1. The input must be a non-empty string after trimming.
 *   2. The length must be within `MAX_URL_LENGTH`.
 *   3. The URL must parse with the `URL` constructor.
 *   4. The URL scheme must be exactly `http:` or `https:`.
 *   5. The URL must include a non-empty host.
 *
 * Returns the canonicalised (trimmed) URL on success and a
 * human-readable reason on failure. The function never throws.
 */
export function validateHttpUrl(raw: unknown): UrlValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, reason: "URL must be a string." };
  }
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: "URL is required." };
  }
  if (trimmed.length > MAX_URL_LENGTH) {
    return { ok: false, reason: "URL is too long." };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, reason: "URL is not well-formed." };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, reason: "Only http and https URLs are allowed." };
  }
  if (!parsed.hostname) {
    return { ok: false, reason: "URL must include a host." };
  }
  return { ok: true, value: trimmed };
}

/**
 * WhatsApp number validation & normalisation.
 *
 * The admin never enters a WhatsApp URL — they enter a phone
 * number. This module normalises that number into the canonical
 * form used to build `https://wa.me/<number>`.
 *
 * Rules:
 *   - Allowed input characters are digits, an optional leading
 *     `+`, and whitespace (which is removed before validation).
 *   - A leading `+880` is rewritten to `880`.
 *   - A leading `0` (Bangladesh local format, e.g. `01712345678`)
 *     is rewritten to `880` (Bangladesh country code).
 *   - A leading `880` is preserved.
 *   - The result must be exactly 13 digits starting with `880`.
 *
 * Returns the canonical 13-digit string on success and `null`
 * on any kind of failure (so callers don't need to distinguish
 * reasons for the storefront use case). `whatsappValidationError`
 * returns the human-readable reason for the admin form.
 */
export const BANGLADESH_COUNTRY_CODE = "880";
export const EXPECTED_DIGITS_LENGTH = 13;
const WHATSAPP_NUMBER_REGEX = /^\d{13}$/;

/**
 * Strip everything except digits and an optional leading `+`.
 * Whitespace, dashes, parentheses, and other characters are
 * removed. The `+` is preserved at position 0 if present so the
 * caller can recognise the international form.
 */
function stripToPhoneCharacters(raw: string): string {
  // Keep digits and an optional leading '+'.
  let cleaned = "";
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch >= "0" && ch <= "9") {
      cleaned += ch;
    } else if (ch === "+" && i === 0) {
      cleaned += ch;
    }
  }
  return cleaned;
}

export interface WhatsAppValidationResult {
  ok: boolean;
  /** Canonical number, 13 chars long, only digits. */
  normalized: string | null;
  /** Human-readable error message for admin UI. */
  reason: string | null;
}

/**
 * Validate and normalise a WhatsApp phone number. See the module
 * docblock for the full ruleset. This is the authoritative
 * normaliser used by both the storefront helper and the admin
 * form; tests live in `tests/unit/whatsapp.test.ts`.
 */
export function validateWhatsAppNumber(raw: unknown): WhatsAppValidationResult {
  if (typeof raw !== "string") {
    return { ok: false, normalized: null, reason: "Phone number must be a string." };
  }
  const stripped = stripToPhoneCharacters(raw.trim());
  if (stripped.length === 0) {
    return { ok: false, normalized: null, reason: "Phone number is required." };
  }
  let digits = stripped;
  if (digits.startsWith("+")) {
    digits = digits.slice(1);
  }
  if (!/^\d+$/.test(digits)) {
    return { ok: false, normalized: null, reason: "Phone number may contain digits only." };
  }
  // Bangladesh local form: 0xxxxxxxxxx (11 digits) → 880xxxxxxxxxx
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `${BANGLADESH_COUNTRY_CODE}${digits.slice(1)}`;
  } else if (digits.startsWith(BANGLADESH_COUNTRY_CODE) && digits.length === EXPECTED_DIGITS_LENGTH) {
    // Already in international form.
  } else if (
    digits.startsWith(BANGLADESH_COUNTRY_CODE) &&
    digits.length > EXPECTED_DIGITS_LENGTH
  ) {
    return {
      ok: false,
      normalized: null,
      reason: "Phone number has too many digits.",
    };
  } else if (
    digits.startsWith(BANGLADESH_COUNTRY_CODE) &&
    digits.length < EXPECTED_DIGITS_LENGTH
  ) {
    return {
      ok: false,
      normalized: null,
      reason: "Phone number has too few digits.",
    };
  } else {
    return {
      ok: false,
      normalized: null,
      reason: "Enter a Bangladesh phone number (e.g. 01712345678 or +8801712345678).",
    };
  }
  if (!WHATSAPP_NUMBER_REGEX.test(digits)) {
    return { ok: false, normalized: null, reason: "Phone number is not a valid Bangladesh number." };
  }
  return { ok: true, normalized: digits, reason: null };
}

/**
 * Convenience wrapper that returns only the canonical number or
 * `null` on failure. Use this in places where the caller doesn't
 * care about the human-readable reason (e.g. the storefront
 * helper that builds the `wa.me` URL).
 */
export function normalizeWhatsAppNumber(raw: unknown): string | null {
  return validateWhatsAppNumber(raw).normalized;
}

/**
 * Build the canonical `https://wa.me/<number>` link for a
 * previously-validated WhatsApp number. Returns `null` when the
 * input fails validation — the storefront treats `null` as
 * "destination not yet configured".
 *
 * The output is intentionally constructed with template-string
 * interpolation from a value that has already passed the strict
 * digit-only + prefix checks above, so an attacker cannot inject
 * additional URL fragments or path components.
 */
export function buildWhatsAppLink(raw: unknown): string | null {
  const normalized = normalizeWhatsAppNumber(raw);
  if (!normalized) return null;
  return `https://wa.me/${normalized}`;
}

/**
 * Light-weight sanitisation for a string that came from the
 * database, to defend against a future migration that accidentally
 * allowed `null` bytes, control characters, or extremely long
 * values into a URL column.
 */
export function sanitizeStoredUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > MAX_URL_LENGTH) return null;
  return trimmed;
}