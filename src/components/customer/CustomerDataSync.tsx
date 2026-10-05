"use client";

import { useEffect } from "react";
import { mergeGuestCartAction } from "@/lib/cart/merge";
import { ensureCustomerProfileAction } from "@/lib/customer/actions";
import { syncWishlistAction } from "@/lib/wishlist/actions";
import { readWishlist } from "@/lib/client-storage/wishlist";
import { readCart, splitCartSlug } from "@/lib/cart";

export default function CustomerDataSync() {
  useEffect(() => {
    let cancelled = false;

    async function resolveProductId(slug: string) {
      const response = await fetch(`/api/catalog/product-id?slug=${encodeURIComponent(slug)}`);
      if (!response.ok) return null;
      const data = (await response.json()) as { id?: string };
      return data.id ?? null;
    }

    async function sync() {
      try {
        const profile = await ensureCustomerProfileAction();
        if (!profile.ok || cancelled) return;

        const wishlist = readWishlist();
        const wishlistItems = (
          await Promise.all(
            wishlist.map(async (item) => {
              const productId = await resolveProductId(item.slug);
              return productId ? { productId, slug: item.slug } : null;
            }),
          )
        ).filter((item): item is { productId: string; slug: string } => item !== null);
        await syncWishlistAction(wishlistItems);

        const cart = readCart();
        const guestLines = (
          await Promise.all(
            cart.map(async (line) => {
              const { productSlug, variationId } = splitCartSlug(line.slug);
              const productId = await resolveProductId(productSlug);
              return productId
                ? { productId, variationId, quantity: line.quantity }
                : null;
            }),
          )
        ).filter(
          (line): line is { productId: string; variationId: string | null; quantity: number } =>
            line !== null,
        );
        await mergeGuestCartAction(guestLines);

        if (!cancelled) {
          localStorage.removeItem("rushayat-cart");
          localStorage.removeItem("rushayat-wishlist");
          window.dispatchEvent(new Event("rushayat-cart-updated"));
          window.dispatchEvent(new Event("rushayat-wishlist-updated"));\n          window.dispatchEvent(new Event("rushayat-customer-data-synced"));
        }
      } catch {
        // Keep guest data locally if remote synchronization fails.
      }
    }

    void sync();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
