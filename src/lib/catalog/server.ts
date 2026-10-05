import { createClient } from "@/lib/supabase/server";
import type {
  CatalogCategory,
  CatalogImage,
  CatalogProduct,
  CatalogProductDetails,
  CatalogVariation,
} from "./types";

const PRODUCT_COLUMNS =
  "id,category_id,name,slug,description,has_variations,base_price,offer_price,availability_status,display_love_count,is_visible,created_at,updated_at";

const VARIATION_COLUMNS =
  "id,product_id,name,color,size,price,offer_price,description,availability,is_active,created_at,updated_at";

const IMAGE_COLUMNS =
  "id,product_id,variation_id,storage_path,sort_order,is_primary,alt_text,created_at";

const CATEGORY_COLUMNS =
  "id,name,slug,description,image_url,parent_id,sort_order";

export async function getVisibleCategories(): Promise<CatalogCategory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select(CATEGORY_COLUMNS)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) throw new Error("Unable to load catalog categories.");
  return (data ?? []) as CatalogCategory[];
}

export async function getVisibleProducts(): Promise<CatalogProduct[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catalog_products")
    .select(PRODUCT_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Unable to load catalog products.");
  return (data ?? []) as CatalogProduct[];
}

export async function getProductBySlug(slug: string): Promise<CatalogProductDetails | null> {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("catalog_products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (productError) throw new Error("Unable to load product.");

  if (!product) return null;

  const [{ data: category, error: categoryError }, { data: variations, error: variationError }, { data: images, error: imageError }] =
    await Promise.all([
      supabase.from("categories").select(CATEGORY_COLUMNS).eq("id", product.category_id).eq("is_active", true).maybeSingle(),
      supabase.from("catalog_product_variations").select(VARIATION_COLUMNS).eq("product_id", product.id).order("created_at"),
      supabase.from("catalog_product_images").select(IMAGE_COLUMNS).eq("product_id", product.id).order("sort_order"),
    ]);

  if (categoryError || variationError || imageError) {
    throw new Error("Unable to load product details.");
  }

  if (!category) return null;

  return {
    ...(product as CatalogProduct),
    category: category as CatalogCategory,
    variations: (variations ?? []) as CatalogVariation[],
    images: (images ?? []) as CatalogImage[],
  };
}
