"use client";

import { useEffect, useState } from "react";
import { readCart } from "@/lib/cart";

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
      if (event.key === "rushayat-cart") update();
    };
    const onCartUpdate = () => update();

    window.addEventListener("storage", onStorage);
    window.addEventListener("rushayat-cart-updated", onCartUpdate);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("rushayat-cart-updated", onCartUpdate);
    };
  }, []);

  return count;
}