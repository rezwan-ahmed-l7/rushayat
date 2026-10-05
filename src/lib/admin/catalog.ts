import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";
import type { CatalogCategory, CatalogProduct, CatalogVariation } from "@/lib/catalog/types";

export async function listAdminCategories() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("categories").select("id,name,slug,description,image_url,parent_id,sort_order,is_active,created_at,updated_at").order("sort_order").order("name");
  if (error) throw new Error("Unable to load categories.");
  return (data ?? []) as CatalogCategory[];
}

export async function listAdminProducts() {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("id,category_id,name,slug,description,has_variations,base_price,sale_price,stock_quantity,low_stock_threshold,availability_status,is_archived,is_visible,created_at,updated_at").order("created_at",{ascending:false});
  if (error) throw new Error("Unable to load products.");
  return data ?? [];
}

export async function saveAdminCategory(input: {
  id?: string | null; name: string; slug: string; description?: string | null;
  imageUrl?: string | null; parentId?: string | null; sortOrder?: number; isActive?: boolean;
}) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_save_category", {
    p_id: input.id ?? null, p_name: input.name, p_slug: input.slug,
    p_description: input.description ?? null, p_image_url: input.imageUrl ?? null,
    p_parent_id: input.parentId ?? null, p_sort_order: input.sortOrder ?? 0,
    p_is_active: input.isActive ?? true,
  });
  if (error) throw new Error(error.message || "Unable to save category.");
  return data as string;
}

export async function saveAdminProduct(input: {
  id?: string | null; categoryId: string; name: string; slug: string; description?: string;
  hasVariations: boolean; basePrice: number; salePrice?: number | null; stockQuantity?: number | null;
  lowStockThreshold?: number | null; availability: "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE";
  isArchived?: boolean; isVisible?: boolean;
}) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_save_product", {
    p_id: input.id ?? null, p_category_id: input.categoryId, p_name: input.name, p_slug: input.slug,
    p_description: input.description ?? "", p_has_variations: input.hasVariations,
    p_base_price: input.basePrice, p_sale_price: input.salePrice ?? null,
    p_stock_quantity: input.stockQuantity ?? null, p_low_stock_threshold: input.lowStockThreshold ?? null,
    p_availability: input.availability, p_is_archived: input.isArchived ?? false,
    p_is_visible: input.isVisible ?? true,
  });
  if (error) throw new Error(error.message || "Unable to save product.");
  return data as string;
}

export async function saveAdminVariation(input: {
  id?: string | null; productId: string; name: string; color?: string | null; size?: string | null;
  price: number; offerPrice?: number | null; description?: string | null; availability?: "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE"; stockQuantity: number; lowStockThreshold?: number | null; isActive?: boolean;
}) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_save_variation", {
    p_id: input.id ?? null, p_product_id: input.productId, p_name: input.name,
    p_color: input.color ?? null, p_size: input.size ?? null, p_price: input.price,
    p_offer_price: input.offerPrice ?? null, p_description: input.description ?? null, p_availability: input.availability ?? "AVAILABLE",
    p_stock_quantity: input.stockQuantity, p_low_stock_threshold: input.lowStockThreshold ?? null,
    p_is_active: input.isActive ?? true,
  });
  if (error) throw new Error(error.message || "Unable to save variation.");
  return data as string;
}

export async function archiveAdminProduct(productId: string) {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_archive_product", { p_product_id: productId });
  if (error) throw new Error(error.message || "Unable to archive product.");
  return data as boolean;
}
