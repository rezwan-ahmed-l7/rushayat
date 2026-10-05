import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import type { CheckoutAddress, CheckoutItem, CheckoutQuote, DeliveryArea, PaymentMethod } from "./types";

export function validateCheckoutPaymentPlan(area: DeliveryArea, method: PaymentMethod) {
  if (area === "INSIDE_DHAKA" && method === "BKASH_DELIVERY_PLUS_COD_REMAINDER") throw new Error("Split payment is available only outside Dhaka.");
  if (area === "OUTSIDE_DHAKA" && method === "COD_FULL") throw new Error("Outside-Dhaka orders require full bKash or delivery advance by bKash with product remainder COD.");
}

export async function createOrderFromCart(input: {
  orderContextId: string; deliveryArea: DeliveryArea; paymentMethod: PaymentMethod;
  address: CheckoutAddress; noReturnAcknowledged: boolean;
}) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  validateCheckoutPaymentPlan(input.deliveryArea, input.paymentMethod);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_order_from_cart", {
    p_order_context_id: input.orderContextId,
    p_delivery_area: input.deliveryArea,
    p_payment_plan: input.paymentMethod,
    p_no_return_acknowledged: input.noReturnAcknowledged,
    p_address: input.address,
  });
  if (error) throw new Error(error.message || "Unable to create order.");
  return data;
}

export async function finalizeOrder(orderId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("finalize_order", { p_order_id: orderId });
  if (error) throw new Error(error.message || "Unable to finalize order.");
  return data;
}

export async function buildCheckoutQuote(input: {
  items: CheckoutItem[]; address: CheckoutAddress; deliveryArea: DeliveryArea; paymentMethod: PaymentMethod;
}): Promise<CheckoutQuote> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  validateCheckoutPaymentPlan(input.deliveryArea, input.paymentMethod);
  if (!input.items.length) throw new Error("Cart is empty.");
  for (const item of input.items) if (!Number.isInteger(item.quantity) || item.quantity <= 0) throw new Error("Invalid quantity.");

  const supabase = await createClient();
  const { data: deliveryCharge, error: deliveryError } = await supabase.rpc("get_delivery_charge", {
    p_delivery_area: input.deliveryArea,
  });
  if (deliveryError || deliveryCharge === null || deliveryCharge === undefined) {
    throw new Error("Delivery charge is not configured.");
  }

  const productIds = [...new Set(input.items.map((item) => item.product_id))];
  const variationIds = [...new Set(input.items.flatMap((item) => item.variation_id ? [item.variation_id] : []))];
  const [{ data: products, error: productError }, { data: variations, error: variationError }] = await Promise.all([
    supabase.from("catalog_products").select("id,name,has_variations,availability_status,base_price,offer_price").in("id", productIds),
    variationIds.length ? supabase.from("catalog_product_variations").select("id,product_id,name,availability,price,offer_price").in("id", variationIds) : Promise.resolve({ data: [], error: null }),
  ]);
  if (productError || variationError) throw new Error("Unable to validate checkout items.");
  const productMap = new Map((products ?? []).map((p) => [p.id, p]));
  const variationMap = new Map((variations ?? []).map((v) => [v.id, v]));
  let subtotal = 0;
  for (const item of input.items) {
    const product = productMap.get(item.product_id);
    if (!product || product.availability_status !== "AVAILABLE") throw new Error("One or more products are unavailable.");
    const variation = item.variation_id ? variationMap.get(item.variation_id) : null;
    if (product.has_variations && (!variation || variation.product_id !== product.id || variation.availability !== "AVAILABLE")) throw new Error("One or more product variations are unavailable.");
    if (!product.has_variations && item.variation_id) throw new Error("Invalid variation selection.");
    subtotal += (variation?.offer_price ?? variation?.price ?? product.offer_price ?? product.base_price) * item.quantity;
  }
  const delivery = Number(deliveryCharge);
  const total = subtotal + delivery;
  return { subtotal, delivery_charge: delivery, discount: 0, total, payment_method: input.paymentMethod, delivery_area: input.deliveryArea };
}
