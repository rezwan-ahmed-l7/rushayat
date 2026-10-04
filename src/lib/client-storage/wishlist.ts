/**
 * Client-side wishlist persistence.
 *
 * In production this would be backed by Supabase Auth and the
 * customer_profiles / wishlist tables. For UI development
 * these small local helpers stand in.
 *
 * Lives under `client-storage/` because the helpers touch
 * `window.localStorage` directly. Components must import
 * these helpers (rather than touching storage themselves) so
 * a future Supabase swap changes a single import per caller.
 */

import { STORAGE_KEYS } from "../store/keys";
import { isBrowser } from "../safe";

export type WishlistItem = { slug: string; addedAt: string };

export function readWishlist(): WishlistItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.wishlist);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is WishlistItem =>
        typeof entry === "object" &&
        entry !== null &&
        typeof (entry as { slug?: unknown }).slug === "string",
    );
  } catch {
    return [];
  }
}

export function writeWishlist(items: WishlistItem[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(items));
  window.dispatchEvent(new Event(STORAGE_KEYS.wishlistUpdatedEvent));
}

export function isInWishlist(slug: string): boolean {
  return readWishlist().some((entry) => entry.slug === slug);
}

export function toggleWishlistItem(slug: string): boolean {
  const current = readWishlist();
  const exists = current.some((entry) => entry.slug === slug);
  const next = exists
    ? current.filter((entry) => entry.slug !== slug)
    : [...current, { slug, addedAt: new Date().toISOString() }];
  writeWishlist(next);
  return !exists;
}