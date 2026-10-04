/**
 * Cart and order context shared helpers.
 *
 * The catalog remains the source of truth for product display
 * details in the storefront. This module provides shared
 * helpers for cart math, price snapshotting for display,
 * and a single place for the order-context shape used by
 * checkout and chat UI.
 *
 * Important: these are display-only helpers. Server-side
 * validation must still revalidate every business-critical
 * value before an order is finalized.
 */

import { formatBDT, products } from "./catalog";
import type { Product } from "./catalog";
import { quoteDelivery } from "./mock/delivery";
import { isInsideDhaka } from "./mock/addresses";
import { STORAGE_KEYS } from "./store/keys";
import type { DeliveryArea } from "./types";

export type CartLine = {
  slug: string;
  quantity: number;
};

export type ResolvedCartLine = CartLine & {
  product: Product;
  /** Variation id when the cart line is a variation, otherwise null. */
  variationId: string | null;
  /** Effective unit price (uses variation price when present). */
  unitPrice: number;
  /** Subtotal for this line (unitPrice × quantity). */
  lineSubtotal: number;
  /** Display name including the variation label when relevant. */
  displayName: string;
};

/**
 * Cart-line slugs for products with variations are encoded as
 * `${productSlug}::${variationId}` so the cart can store several
 * variations of the same product independently. This helper splits
 * that encoding back into its parts.
 */
export function splitCartSlug(slug: string): {
  productSlug: string;
  variationId: string | null;
} {
  const sep = slug.indexOf("::");
  if (sep === -1) return { productSlug: slug, variationId: null };
  return {
    productSlug: slug.slice(0, sep),
    variationId: slug.slice(sep + 2),
  };
}

export function encodeCartSlug(
  productSlug: string,
  variationId: string | null,
): string {
  return variationId ? `${productSlug}::${variationId}` : productSlug;
}

export const CART_STORAGE_KEY = STORAGE_KEYS.cart;

export function readCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.cart);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartLine =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as { slug?: unknown }).slug === "string" &&
          Number.isFinite((entry as { quantity?: unknown }).quantity),
      )
      .map((entry) => ({
        slug: (entry as CartLine).slug,
        quantity: Math.max(1, Math.floor((entry as CartLine).quantity)),
      }));
  } catch {
    return [];
  }
}

export function writeCart(cart: CartLine[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  // Notify same-window subscribers (e.g. the bag count badge)
  window.dispatchEvent(new Event(STORAGE_KEYS.cartUpdatedEvent));
}

export function resolveCart(cart: CartLine[]): ResolvedCartLine[] {
  return cart
    .map((line) => {
      const { productSlug, variationId } = splitCartSlug(line.slug);
      const product = products.find((item) => item.slug === productSlug);
      if (!product) return null;
      const variation =
        variationId && product.variations
          ? product.variations.find((v) => v.id === variationId)
          : null;
      const unitPrice =
        variation && typeof variation.price === "number"
          ? variation.price
          : product.price;
      const displayName = variation
        ? `${product.name} · ${variation.name}`
        : product.name;
      return {
        ...line,
        product,
        variationId,
        unitPrice,
        lineSubtotal: unitPrice * line.quantity,
        displayName,
      };
    })
    .filter((line): line is ResolvedCartLine => line !== null);
}

export function cartSubtotal(lines: ResolvedCartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineSubtotal, 0);
}

export type CheckoutTotals = {
  subtotal: number;
  discount: number;
  discountCap: number;
  cappedDiscount: number;
  deliveryCharge: number;
  deliveryArea: DeliveryArea;
  finalAmount: number;
  priceChanged: boolean;
};

export type PriceWarning = {
  slug: string;
  productName: string;
  previous: number;
  current: number;
};

export function calculateCheckoutTotals(
  lines: ResolvedCartLine[],
  division: string | null,
  discount: number,
  priceWarnings: PriceWarning[],
): CheckoutTotals {
  const subtotal = cartSubtotal(lines);
  const safeDiscount = Math.max(0, Math.min(discount, subtotal));
  const delivery =
    division && division.length > 0
      ? quoteDelivery(division)
      : { deliveryArea: "Inside Dhaka" as DeliveryArea, deliveryCharge: 0, estimatedDeliveryWindow: "" };
  const finalAmount = Math.max(0, subtotal - safeDiscount + delivery.deliveryCharge);
  return {
    subtotal,
    discount,
    discountCap: subtotal,
    cappedDiscount: safeDiscount,
    deliveryCharge: delivery.deliveryCharge,
    deliveryArea: delivery.deliveryArea,
    finalAmount,
    priceChanged: priceWarnings.length > 0,
  };
}

export function summariseTotals(totals: CheckoutTotals): Array<{ label: string; value: string; subtle?: boolean }> {
  const items: Array<{ label: string; value: string; subtle?: boolean }> = [
    { label: "Product subtotal", value: `৳${formatBDT(totals.subtotal)}` },
  ];
  if (totals.cappedDiscount > 0) {
    items.push({ label: "Bargain discount", value: `−৳${formatBDT(totals.cappedDiscount)}`, subtle: true });
  }
  items.push({
    label: `Delivery (${totals.deliveryArea})`,
    value: totals.deliveryCharge > 0 ? `৳${formatBDT(totals.deliveryCharge)}` : "—",
    subtle: true,
  });
  items.push({ label: "Total payable", value: `৳${formatBDT(totals.finalAmount)}` });
  return items;
}

export function formatAddressShort(parts: {
  recipientName: string;
  area: string;
  district: string;
  division: string;
}): string {
  return `${parts.recipientName} · ${parts.area}, ${parts.district}, ${parts.division}`;
}

export function detectDeliveryArea(division: string): DeliveryArea {
  return isInsideDhaka(division) ? "Inside Dhaka" : "Outside Dhaka";
}