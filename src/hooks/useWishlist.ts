"use client";

import { useEffect, useState } from "react";
import { readWishlist, toggleWishlistItem, type WishlistItem } from "@/lib/mock/session";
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
    window.addEventListener("rushayat-wishlist-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("rushayat-wishlist-updated", refresh);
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