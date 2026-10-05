import type { Metadata } from "next";
import ShopPageContent from "@/components/shop/ShopPageContent";
import { getStorefrontCatalog } from "@/lib/catalog/storefront";

/**
 * The /search route renders the existing shop view — the
 * storefront's browse/search/filter experience is a single
 * page with a search input, category tabs and price filters.
 *
 * Keeping it as a separate URL preserves the header search
 * affordance and the established UX decision that searching
 * and browsing are the same view.
 */
export const metadata: Metadata = {
  title: "Search",
  description:
    "Search the Rushayat catalog of jewelry, beauty and accessories.",
  // Search results pages are stateful and should not be indexed
  // individually — only the canonical /search entry point is.
  robots: {
    index: false,
    follow: true,
  },
  alternates: {
    canonical: "/search",
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const catalog = await getStorefrontCatalog();
  return <ShopPageContent initialQuery={params.q ?? ""} initialCategories={catalog.categories} initialProducts={catalog.products} />;
}