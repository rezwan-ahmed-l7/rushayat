"use client";

import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";
import { STORAGE_KEYS } from "@/lib/store/keys";

/**
 * Returns the current cart count from localStorage and
 * automatically updates when the cart changes (storage
 * events + same-window custom event).
 *
 * SSR safe — starts at 0 and hydrates on mount.
 */
export function useCartCount(): number {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const update = () => {
      const cart = readCart();
      const total = cart.reduce((sum, line) => sum + line.quantity, 0);
      setCount(total);
    };

    update();

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.cart) update();
    };
    const onCartUpdate = () => update();

    window.addEventListener("storage", onStorage);
    window.addEventListener(STORAGE_KEYS.cartUpdatedEvent, onCartUpdate);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_KEYS.cartUpdatedEvent, onCartUpdate);
    };
  }, []);

  return count;
}