import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";

export async function listAdminProductImages(productId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("product_images")
    .select("id,product_id,variation_id,storage_path,sort_order,is_primary,alt_text,created_at")
    .eq("product_id", productId).order("sort_order", { ascending: true });
  if (error) throw new Error("Unable to load product images.");
  return (data ?? []).map((image) => ({
    ...image,
    publicUrl: supabase.storage.from("product-images").getPublicUrl(image.storage_path).data.publicUrl,
  }));
}
