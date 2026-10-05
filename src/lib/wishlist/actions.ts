"use server";

import { getAuthenticatedUser } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { listWishlist } from "./server";

export async function syncWishlistAction(items: Array<{ productId: string; slug?: string }>) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };

  const supabase = await createClient();
  const validIds = [...new Set(items.map((item) => item.productId).filter(Boolean))];
  if (validIds.length) {
    const { error } = await supabase
      .from("wishlist_items")
      .upsert(validIds.map((productId) => ({ product_id: productId, customer_id: user.id })), {
        onConflict: "product_id,customer_id",
        ignoreDuplicates: true,
      });
    if (error) throw new Error("Unable to sync wishlist.");
  }
  return { ok: true as const, items: await listWishlist() };
}

export async function toggleWishlistAction(productId: string) {
  const user = await getAuthenticatedUser();
  if (!user) return { ok: false as const, reason: "AUTH_REQUIRED" as const };

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("customer_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();
  if (readError) throw new Error("Unable to read wishlist.");

  if (existing) {
    const { error } = await supabase.from("wishlist_items").delete().eq("id", existing.id).eq("customer_id", user.id);
    if (error) throw new Error("Unable to remove wishlist item.");
  } else {
    const { error } = await supabase.from("wishlist_items").insert({ customer_id: user.id, product_id: productId });
    if (error) throw new Error("Unable to save wishlist item.");
  }
  return { ok: true as const, items: await listWishlist() };
}
