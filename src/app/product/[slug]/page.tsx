import type { Metadata } from "next";
import ProductPageContent from "@/components/product/ProductPageContent";
import { getProduct, products } from "@/lib/catalog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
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

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProductPageContent slug={slug} />;
}