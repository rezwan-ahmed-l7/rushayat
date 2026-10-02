/**
 * Mock session / wishlist helpers.
 *
 * In production these would be backed by Supabase Auth and
 * the customer_profiles / wishlist tables. For UI development
 * these small local helpers stand in.
 */

const WISHLIST_STORAGE_KEY = "rushayat-wishlist";

export type WishlistItem = { slug: string; addedAt: string };

function isBrowser() {
  return typeof window !== "undefined";
}

export function readWishlist(): WishlistItem[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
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
  window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("rushayat-wishlist-updated"));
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