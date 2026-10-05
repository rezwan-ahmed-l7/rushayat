"use server";

import { getAuthenticatedUser } from "@/lib/auth/server";
import { addToCart, getOrCreateActiveCart, removeFromCart } from "./server";

export async function addToCartAction(input: { productId: string; variationId?: string | null; quantity?: number }) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };
  await addToCart({ productId: input.productId, variationId: input.variationId ?? null, quantity: input.quantity ?? 1 });
  return { ok: true as const, cart: await getOrCreateActiveCart() };
}

export async function removeFromCartAction(itemId: string) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };
  await removeFromCart(itemId);
  return { ok: true as const, cart: await getOrCreateActiveCart() };
}

export async function setCartQuantityAction(input: { productId: string; variationId?: string | null; quantity: number }) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };
  const cart = await getOrCreateActiveCart();
  const item = cart.items.find((entry) => entry.product_id === input.productId && (entry.variation_id ?? null) === (input.variationId ?? null));
  if (input.quantity <= 0) {
    if (item) await removeFromCart(item.id);
  } else {
    await addToCart({ productId: input.productId, variationId: input.variationId ?? null, quantity: input.quantity });
  }
  return { ok: true as const, cart: await getOrCreateActiveCart() };
}
