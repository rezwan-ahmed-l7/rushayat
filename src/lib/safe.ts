/**
 * Defensive helpers used across the storefront.
 *
 * The mock layer can be left with malformed localStorage data by
 * earlier versions, manually edited entries, or partial writes.
 * These helpers keep date/number/JSON parsing from crashing the
 * UI when that happens.
 *
 * They are intentionally tiny: pure functions, no React, no DOM
 * assumptions beyond the `isBrowser` helper.
 */

/**
 * True when running in a browser context. Replaces the
 * `typeof window !== "undefined"` checks duplicated across
 * cart/wishlist/payment-attempt helpers.
 */
export function isBrowser(): boolean {
  return typeof window !== "undefined";
}

/**
 * Parse a value into a `Date`, returning null when the input is
 * missing or unparseable. Never throws.
 */
export function safeDate(
  input: string | number | Date | null | undefined,
): Date | null {
  if (input === null || input === undefined || input === "") return null;
  if (input instanceof Date) {
    return Number.isFinite(input.getTime()) ? input : null;
  }
  const date = new Date(input);
  return Number.isFinite(date.getTime()) ? date : null;
}

/**
 * Format a date with `Intl.DateTimeFormat` and return an empty
 * string when the input is invalid. Centralised so every
 * "Member since", "Placed on", "Updated" label stays
 * consistent and never renders "NaN/NaN/NaN".
 */
export function safeFormatDate(
  input: string | number | Date | null | undefined,
  locale?: string | string[],
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = safeDate(input);
  if (!date) return "";
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return "";
  }
}

/**
 * Format a time with `Intl.DateTimeFormat`. Returns "" on
 * invalid input. Use for "Today · 14:32"-style timestamps.
 */
export function safeFormatTime(
  input: string | number | Date | null | undefined,
  locale?: string | string[],
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = safeDate(input);
  if (!date) return "";
  try {
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return "";
  }
}

/**
 * Coerce unknown input into a finite number. Falls back to
 * `fallback` when the input is not a finite number. Used for
 * any value that came from a string field on the wire (e.g.
 * user-typed "250" for a discount).
 */
export function safeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

/**
 * Parse JSON safely. Returns `fallback` when:
 *   - input is null/empty
 *   - JSON.parse throws
 *   - parsed value fails the optional `guard` predicate
 *
 * The optional `guard` lets callers assert shape at runtime
 * without pulling in a schema library.
 */
export function parseJSON<T>(
  raw: string | null,
  fallback: T,
  guard?: (value: unknown) => value is T,
): T {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (guard) {
      return guard(parsed) ? parsed : fallback;
    }
    return parsed as T;
  } catch {
    return fallback;
  }
}