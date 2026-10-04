"use client";

import { useEffect, useState } from "react";
import { readWishlist, toggleWishlistItem, type WishlistItem } from "@/lib/client-storage/wishlist";
import { STORAGE_KEYS } from "@/lib/store/keys";
import { useHasMounted } from "./useHasMounted";

export function useWishlist() {
  const [items, setItems] = useState<WishlistItem[]>(() =>
    typeof window === "undefined" ? [] : readWishlist(),
  );
  const mounted = useHasMounted();

  useEffect(() => {
    if (!mounted) return;
    const refresh = () => setItems(readWishlist());
    window.addEventListener("storage", refresh);
    window.addEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);
    };
  }, [mounted]);

  return {
    items,
    isSaved: (slug: string) => items.some((item) => item.slug === slug),
    toggle: (slug: string) => {
      const nowSaved = toggleWishlistItem(slug);
      setItems(readWishlist());
      return nowSaved;
    },
  };
}