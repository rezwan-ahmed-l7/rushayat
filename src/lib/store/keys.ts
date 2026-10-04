/**
 * Centralised storage keys for the Rushayat storefront.
 *
 * Every localStorage / sessionStorage key the client uses lives
 * here. Components and helpers MUST import from this file
 * rather than typing the literal string.
 *
 * The split between `local` and `session` is intentional:
 *   - `local` survives tab/browser restarts (cart, wishlist,
 *     payment-attempts).
 *   - `session` is per-tab and is cleared when the tab closes
 *     (the just-confirmed order snapshot).
 */

export const STORAGE_KEYS = {
  // Cart (localStorage)
  cart: "rushayat-cart",
  cartUpdatedEvent: "rushayat-cart-updated",

  // Wishlist (localStorage)
  wishlist: "rushayat-wishlist",
  wishlistUpdatedEvent: "rushayat-wishlist-updated",

  // Payment attempts registry (localStorage — value is a map
  // keyed by order number)
  paymentAttempts: "rushayat-payment-attempts",

  // Last confirmed order (sessionStorage — wiped on tab close)
  lastOrder: "rushayat-last-order",
} as const;

export type StorageKey =
  (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];