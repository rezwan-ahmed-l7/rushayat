import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";

export type WishlistRecord = { productId: string; slug: string; addedAt: string };

export async function listWishlist() {
  const user = await getAuthenticatedUser();
  if (!user) return [] as WishlistRecord[];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("id,product_id,created_at")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error("Unable to load wishlist.");

  const ids = [...new Set((data ?? []).map((item) => item.product_id))];
  if (!ids.length) return [];

  const { data: products, error: productError } = await supabase
    .from("catalog_products")
    .select("id,slug")
    .in("id", ids);
  if (productError) throw new Error("Unable to resolve wishlist.");

  const slugById = new Map((products ?? []).map((p) => [p.id, p.slug]));
  return (data ?? [])
    .map((item) => {
      const slug = slugById.get(item.product_id);
      return slug ? { productId: item.product_id, slug, addedAt: item.created_at } : null;
    })
    .filter((item): item is WishlistRecord => item !== null);
}
