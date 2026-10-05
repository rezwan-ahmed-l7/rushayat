import type { Metadata } from "next";
import ProductPageContent from "@/components/product/ProductPageContent";
import { getStorefrontCatalog, getStorefrontProduct } from "@/lib/catalog/storefront";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getStorefrontProduct(slug);
  const product = data?.product;
  if (!product) {
    return {
      title: "Piece not found",
      description: "That piece could not be found in the Rushayat edit.",
      robots: { index: false, follow: false },
    };
  }
  const title = product.name;
  const description = product.description
    ? `${product.description} — curated by Rushayat.`
    : `${product.name} — curated by Rushayat.`;
  return {
    title,
    description,
    alternates: {
      canonical: `/product/${product.slug}`,
    },
    openGraph: {
      title: `${product.name} — Rushayat`,
      description,
      type: "website",
      images: product.image
        ? [{ url: product.image, alt: product.name }]
        : undefined,
    },
  };
}

export async function generateStaticParams() {
  return [];
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getStorefrontProduct(slug);
  const catalog = data ? await getStorefrontCatalog() : null;
  const relatedProducts = catalog && data
    ? catalog.products.filter((item) => item.category === data.product.category)
    : [];
  return <ProductPageContent slug={slug} initialProduct={data?.product ?? null} initialImages={data?.images ?? []} relatedProducts={relatedProducts} />;
}