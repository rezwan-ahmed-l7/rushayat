import type { MetadataRoute } from "next";
import { products, categories } from "@/lib/catalog";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://rushayat.com";

/**
 * Sitemap for the Rushayat storefront.
 *
 * Only includes the indexable surfaces: the home, the shop
 * collection, the search entry point, and every product
 * detail. User/state surfaces (cart, checkout, chat, account)
 * are intentionally excluded — they are noindexed in their
 * page metadata.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/search`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    ...categories.map((category) => ({
      url: `${SITE_URL}/shop?category=${encodeURIComponent(category.slug)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${SITE_URL}/product/${product.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}