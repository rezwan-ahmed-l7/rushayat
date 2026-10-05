"use client";

import { useEffect, useState } from "react";
import { readWishlist, toggleWishlistItem, type WishlistItem } from "@/lib/client-storage/wishlist";
import { STORAGE_KEYS } from "@/lib/store/keys";
import { toggleWishlistAction, syncWishlistAction } from "@/lib/wishlist/actions";
import { useHasMounted } from "./useHasMounted";

export function useWishlist() {
  const [items, setItems] = useState<WishlistItem[]>(() =>
    typeof window === "undefined" ? [] : readWishlist(),
  );
  const [authenticated, setAuthenticated] = useState(false);
  const mounted = useHasMounted();

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    const refresh = () => setItems(readWishlist());
    const refreshRemote = async () => {
      try {
        const result = await syncWishlistAction([]);
        if (!active || !result.ok) return;
        setAuthenticated(true);
        setItems(result.items.map((item) => ({ slug: item.slug, addedAt: item.addedAt })));
      } catch {
        // Keep local fallback.
      }
    };
    window.addEventListener("storage", refresh);
    window.addEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);\n    window.addEventListener("rushayat-customer-data-synced", refreshRemote);

    async function loadRemote() {
      try {
        const result = await syncWishlistAction([]);
        if (!active || !result.ok) return;
        setAuthenticated(true);
        setItems(result.items.map((item) => ({ slug: item.slug, addedAt: item.addedAt })));
      } catch {
        // Guest/local wishlist remains the fallback.
      }
    }
    void loadRemote();

    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);\n      window.removeEventListener("rushayat-customer-data-synced", refreshRemote);
    };
  }, [mounted]);

  async function toggle(slug: string, productId?: string) {
    if (!authenticated || !productId) {
      const nowSaved = toggleWishlistItem(slug);
      setItems(readWishlist());
      return nowSaved;
    }

    const wasSaved = items.some((item) => item.slug === slug);
    setItems((current) =>
      wasSaved
        ? current.filter((item) => item.slug !== slug)
        : [...current, { slug, addedAt: new Date().toISOString() }],
    );
    try {
      const result = await toggleWishlistAction(productId);
      if (!result.ok) throw new Error("Authentication required.");
      setItems(result.items.map((item) => ({ slug: item.slug, addedAt: item.addedAt })));
      return !wasSaved;
    } catch {
      setItems((current) =>
        wasSaved
          ? [...current, { slug, addedAt: new Date().toISOString() }]
          : current.filter((item) => item.slug !== slug),
      );
      return wasSaved;
    }
  }

  return {
    items,
    isSaved: (slug: string) => items.some((item) => item.slug === slug),
    toggle,
  };
}