import type { Product } from "@/lib/catalog";
import type { CartLine, ResolvedCartLine } from "@/lib/cart";

export function resolveCartAgainstCatalog(cart: CartLine[], products: Product[]): ResolvedCartLine[] {
  return cart.map((line) => {
    const separator = line.slug.indexOf("::");
    const productSlug = separator === -1 ? line.slug : line.slug.slice(0, separator);
    const variationId = separator === -1 ? null : line.slug.slice(separator + 2);
    const product = products.find((item) => item.slug === productSlug);
    if (!product) return null;
    const variation = variationId && product.variations ? product.variations.find((item) => item.id === variationId) ?? null : null;
    const unitPrice = variation?.price ?? product.price;
    return { ...line, variationId, product, unitPrice, lineSubtotal: unitPrice * line.quantity, displayName: variation ? product.name + " · " + variation.name : product.name };
  }).filter((line): line is ResolvedCartLine => line !== null);
}
