/**
 * Client-side payment-attempts storage and the
 * "last-confirmed-order" snapshot.
 *
 * In production these would be Supabase tables
 * (`payment_attempts`, `orders`); for UI development this
 * module owns the localStorage / sessionStorage keys in one
 * place so a future migration changes one import per caller.
 */

import { STORAGE_KEYS } from "../store/keys";
import { isBrowser, parseJSON, safeNumber } from "../safe";
import type { OrderSummary, PaymentRecord } from "../types";

/**
 * Predicate that confirms a parsed JSON value has the shape
 * `Record<orderNumber, PaymentRecord[]>`. Used together with
 * `parseJSON` so malformed or unparseable storage never throws.
 */
function isPaymentRecordMap(
  value: unknown,
): value is Record<string, PaymentRecord[]> {
  if (typeof value !== "object" || value === null) return false;
  for (const [key, list] of Object.entries(value)) {
    if (typeof key !== "string") return false;
    if (!Array.isArray(list)) return false;
  }
  return true;
}

const EMPTY_ATTEMPTS: Record<string, PaymentRecord[]> = {};

/**
 * Read the entire attempts registry, or `{}` if missing /
 * malformed.
 */
function readAttemptsRegistry(): Record<string, PaymentRecord[]> {
  if (!isBrowser()) return EMPTY_ATTEMPTS;
  return parseJSON<Record<string, PaymentRecord[]>>(
    window.localStorage.getItem(STORAGE_KEYS.paymentAttempts),
    EMPTY_ATTEMPTS,
    isPaymentRecordMap,
  );
}

/**
 * Persist the entire attempts registry.
 */
function writeAttemptsRegistry(
  registry: Record<string, PaymentRecord[]>,
): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.paymentAttempts,
      JSON.stringify(registry),
    );
  } catch {
    /* ignore quota / serialisation errors */
  }
}

/**
 * All recorded payment attempts for a given order number.
 * Returns `[]` if the order has no attempts or the registry
 * is missing.
 */
export function readPaymentAttempts(orderNumber: string): PaymentRecord[] {
  const registry = readAttemptsRegistry();
  return registry[orderNumber] ?? [];
}

/**
 * Replace the recorded attempts for a single order. Other
 * orders in the registry are preserved.
 */
export function writePaymentAttempts(
  orderNumber: string,
  attempts: PaymentRecord[],
): void {
  const registry = readAttemptsRegistry();
  registry[orderNumber] = attempts;
  writeAttemptsRegistry(registry);
}

/**
 * Append a single attempt for the given order. Generates a
 * fallback id when one is not provided.
 */
export function appendPaymentAttempt(
  orderNumber: string,
  attempt: PaymentRecord,
): void {
  const current = readPaymentAttempts(orderNumber);
  writePaymentAttempts(orderNumber, [...current, attempt]);
}

/**
 * Read the snapshot of the last confirmed order from
 * sessionStorage. Returns `null` if missing or malformed.
 */
export function readLastOrder(): OrderSummary | null {
  if (!isBrowser()) return null;
  return parseJSON<OrderSummary | null>(
    window.sessionStorage.getItem(STORAGE_KEYS.lastOrder),
    null,
  );
}

/**
 * Persist the just-confirmed order snapshot.
 *
 * Intentionally loosely typed — checkout writes its own
 * extended shape (with UI-only fields like `acknowledged`),
 * and the order-success page re-applies required fields
 * when it parses the snapshot back. The runtime shape is
 * just a JSON object in sessionStorage.
 */
export function writeLastOrder(snapshot: unknown): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(
      STORAGE_KEYS.lastOrder,
      JSON.stringify(snapshot),
    );
  } catch {
    /* ignore */
  }
}

/**
 * Re-export `safeNumber` here so consumers that import from
 * this module can build `PaymentRecord` entries with a single
 * import (avoids leaking safe.ts as a second import line).
 */
export { safeNumber };