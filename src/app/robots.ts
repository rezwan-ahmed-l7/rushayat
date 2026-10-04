import type { MetadataRoute } from "next";

/**
 * robots.txt for the Rushayat storefront.
 *
 * Indexable:
 *   - /              home
 *   - /shop          collection
 *   - /search        search entry point (the ?q= state is noindex)
 *   - /product/*     product detail
 *
 * Not indexable (user / state pages):
 *   - /cart          per-user bag
 *   - /checkout      per-user checkout
 *   - /order-success per-user confirmation
 *   - /chat          per-user conversation
 *   - /account/*     per-user account, orders, wishlist, addresses
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/shop", "/search", "/product/"],
        disallow: [
          "/cart",
          "/checkout",
          "/order-success",
          "/chat",
          "/account",
        ],
      },
    ],
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://rushayat.com"}/sitemap.xml`,
  };
}
