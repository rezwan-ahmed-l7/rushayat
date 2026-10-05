import { createClient } from "@/lib/supabase/server";
import { getVisibleCategories, getVisibleProducts, getProductBySlug } from "./server";
import type { CatalogProduct } from "./types";
import type { Product, ProductVariation } from "@/lib/catalog";

function imageUrl(path: string | null, supabase: Awaited<ReturnType<typeof createClient>>) {
  if (!path) return "";
  return supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
}

function toProduct(product: CatalogProduct, categorySlug: string, image: string, variations: ProductVariation[] = []): Product {
  const price = Number(product.offer_price ?? product.base_price);
  const oldPrice = product.offer_price != null && Number(product.offer_price) < Number(product.base_price)
    ? Number(product.base_price) : undefined;
  return {
    slug: product.slug, name: product.name, category: categorySlug, price, oldPrice,
    loves: product.display_love_count ?? 0, image, description: product.description ?? "",
    details: [], availability: product.availability_status,
    requestable: product.availability_status === "REQUESTABLE",
    hasVariations: product.has_variations, variations,
  };
}

export async function getStorefrontCatalog() {
  const [categories, products] = await Promise.all([getVisibleCategories(), getVisibleProducts()]);
  const supabase = await createClient();
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const imageRows = await Promise.all(products.map(async (product) => {
    const { data } = await supabase.from("catalog_product_images").select("storage_path")
      .eq("product_id", product.id).order("sort_order").limit(1).maybeSingle();
    return imageUrl(data?.storage_path ?? null, supabase);
  }));
  return {
    categories: categories.map((c) => ({ name: c.name, slug: c.slug, image: c.image_url ?? "" })),
    products: products.map((p, i) => toProduct(p, categoryMap.get(p.category_id)?.slug ?? "", imageRows[i])),
  };
}

export async function getStorefrontProduct(slug: string) {
  const details = await getProductBySlug(slug);
  if (!details) return null;
  const supabase = await createClient();
  const variations = details.variations.map((v) => ({
    id: v.id, name: v.name, price: Number(v.offer_price ?? v.price),
    oldPrice: v.offer_price != null && Number(v.offer_price) < Number(v.price) ? Number(v.price) : undefined,
    availability: v.availability,
  }));
  return {
    product: toProduct(details, details.category.slug, imageUrl(details.images[0]?.storage_path ?? null, supabase), variations),
    category: details.category,
    images: details.images.map((i) => imageUrl(i.storage_path, supabase)),
  };
}
