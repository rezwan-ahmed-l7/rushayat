"use server";

import { getAuthenticatedUser } from "@/lib/auth/server";
import { addToCart, getOrCreateActiveCart } from "./server";

export async function mergeGuestCartAction(
  lines: Array<{ productId: string; variationId?: string | null; quantity: number }>,
) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };

  let cart = await getOrCreateActiveCart();

  for (const line of lines) {
    if (!line.productId || !Number.isInteger(line.quantity) || line.quantity <= 0) continue;

    const existing = cart.items.find(
      (item) =>
        item.product_id === line.productId &&
        (item.variation_id ?? null) === (line.variationId ?? null),
    );
    const quantity = (existing?.quantity ?? 0) + line.quantity;

    await addToCart({
      productId: line.productId,
      variationId: line.variationId ?? null,
      quantity,
    });
    cart = await getOrCreateActiveCart();
  }

  return { ok: true as const, cart };
}
