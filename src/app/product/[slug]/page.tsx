import ProductPageContent from "@/components/product/ProductPageContent";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductPageContent slug={slug} />;
}
