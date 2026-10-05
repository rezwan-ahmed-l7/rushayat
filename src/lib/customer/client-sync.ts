"use client";

import { useEffect } from "react";
import { mergeGuestCartAction } from "@/lib/cart/merge";
import { ensureCustomerProfileAction } from "@/lib/customer/actions";
import { syncWishlistAction } from "@/lib/wishlist/actions";
import { readWishlist } from "@/lib/client-storage/wishlist";
import { readCart, splitCartSlug } from "@/lib/cart";

export function CustomerDataSync() {
  useEffect(() => {
    let cancelled = false;
    async function sync() {
      try {
        const profile = await ensureCustomerProfileAction();
        if (!profile.ok || cancelled) return;

        const wishlist = readWishlist();
        const productIds = await Promise.all(
          wishlist.map(async (item) => {
            const response = await fetch(`/api/catalog/product-id?slug=${encodeURIComponent(item.slug)}`);
            if (!response.ok) return null;
            const data = (await response.json()) as { id?: string };
            return data.id ? { productId: data.id, slug: item.slug } : null;
          }),
        );
        const validWishlist = productIds.filter((item): item is { productId: string; slug: string } => item !== null);
        await syncWishlistAction(validWishlist);

        const guestLines = readCart().map((line) => {
          const { productSlug, variationId } = splitCartSlug(line.slug);
          return { productSlug, variationId, quantity: line.quantity };
        });
        const ids = await Promise.all(
          guestLines.map(async (line) => {
            const response = await fetch(`/api/catalog/product-id?slug=${encodeURIComponent(line.productSlug)}`);
            if (!response.ok) return null;
            const data = (await response.json()) as { id?: string };
            return data.id ? { productId: data.id, variationId: line.variationId, quantity: line.quantity } : null;
          }),
        );
        const validLines = ids.filter((line): line is { productId: string; variationId: string | null; quantity: number } => line !== null);
        await mergeGuestCartAction(validLines);

        if (!cancelled) {
          localStorage.removeItem("rushayat-cart");
          localStorage.removeItem("rushayat-wishlist");
          window.dispatchEvent(new Event("rushayat-cart-updated"));
          window.dispatchEvent(new Event("rushayat-wishlist-updated"));
        }
      } catch {
        // Guest data is retained if synchronization fails.
      }
    }
    void sync();
    return () => { cancelled = true; };
  }, []);

  return null;
}
