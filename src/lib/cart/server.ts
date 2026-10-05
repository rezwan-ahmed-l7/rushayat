import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/auth/server";
import type { CartView } from "./types";

const CART_COLUMNS = "id,customer_id,status,created_at,updated_at";
const ITEM_COLUMNS = "id,cart_id,product_id,variation_id,quantity,unit_price_snapshot,created_at,updated_at";

function currentPrice(
  product: { base_price: number; offer_price: number | null },
  variation?: { price: number; offer_price: number | null } | null,
) {
  const base = variation?.price ?? product.base_price;
  const offer = variation?.offer_price ?? product.offer_price;
  return offer ?? base;
}

export async function getOrCreateActiveCart(): Promise<CartView> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");

  const supabase = await createClient();

  let { data: cart, error } = await supabase
    .from("carts")
    .select(CART_COLUMNS)
    .eq("customer_id", user.id)
    .eq("status", "ACTIVE")
    .maybeSingle();

  if (error) throw new Error("Unable to load cart.");

  if (!cart) {
    const result = await supabase
      .from("carts")
      .insert({ customer_id: user.id, status: "ACTIVE" })
      .select(CART_COLUMNS)
      .single();

    if (result.error) throw new Error("Unable to create cart.");
    cart = result.data;
  }

  const { data: items, error: itemError } = await supabase
    .from("cart_items")
    .select(ITEM_COLUMNS)
    .eq("cart_id", cart.id)
    .order("created_at");

  if (itemError) throw new Error("Unable to load cart items.");

  const productIds = [...new Set((items ?? []).map((item) => item.product_id))];
  const variationIds = [...new Set((items ?? []).flatMap((item) => item.variation_id ? [item.variation_id] : []))];

  const [{ data: products, error: productsError }, { data: variations, error: variationsError }] =
    await Promise.all([
      productIds.length
        ? supabase.from("catalog_products").select("id,name,slug,availability_status,base_price,offer_price").in("id", productIds)
        : Promise.resolve({ data: [], error: null }),
      variationIds.length
        ? supabase.from("catalog_product_variations").select("id,name,price,offer_price,availability").in("id", variationIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

  if (productsError || variationsError) throw new Error("Unable to resolve cart products.");

  const productMap = new Map((products ?? []).map((product) => [product.id, product]));
  const variationMap = new Map((variations ?? []).map((variation) => [variation.id, variation]));

  return {
    ...(cart as CartView),
    items: (items ?? [])
      .map((item) => {
        const product = productMap.get(item.product_id);
        if (!product) return null;
        const variation = item.variation_id ? variationMap.get(item.variation_id) ?? null : null;
        return { ...item, product, variation };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  };
}

export async function addToCart(input: {
  productId: string;
  variationId?: string | null;
  quantity: number;
}) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    throw new Error("Quantity must be a positive integer.");
  }

  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("catalog_products")
    .select("id,has_variations,availability_status,base_price,offer_price")
    .eq("id", input.productId)
    .maybeSingle();

  if (productError || !product) throw new Error("Product is unavailable.");
  if (product.availability_status !== "AVAILABLE") {
    throw new Error("This product cannot be added to a normal purchase cart.");
  }

  let variation: { id: string; product_id: string; price: number; offer_price: number | null; availability: string } | null = null;
  if (product.has_variations) {
    if (!input.variationId) throw new Error("A product variation is required.");
    const result = await supabase
      .from("catalog_product_variations")
      .select("id,product_id,price,offer_price,availability")
      .eq("id", input.variationId)
      .eq("product_id", input.productId)
      .eq("is_active", true)
      .maybeSingle();
    if (result.error || !result.data) throw new Error("Product variation is unavailable.");
    variation = result.data;
    if (variation.availability !== "AVAILABLE") {
      throw new Error("This variation cannot be added to a normal purchase cart.");
    }
  } else if (input.variationId) {
    throw new Error("This product does not use variations.");
  }

  const cart = await getOrCreateActiveCart();
  const unitPrice = currentPrice(product, variation);

  const { error } = await supabase
    .from("cart_items")
    .upsert(
      {
        cart_id: cart.id,
        product_id: product.id,
        variation_id: variation?.id ?? null,
        quantity: input.quantity,
        unit_price_snapshot: unitPrice,
      },
      { onConflict: "cart_id,product_id,variation_id" },
    );

  if (error) throw new Error("Unable to update cart.");
}

export async function removeFromCart(itemId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");

  const supabase = await createClient();
  const { data: cart } = await supabase
    .from("carts")
    .select("id")
    .eq("customer_id", user.id)
    .eq("status", "ACTIVE")
    .maybeSingle();

  if (!cart) throw new Error("Active cart not found.");

  const { error } = await supabase
    .from("cart_items")
    .delete()
    .eq("id", itemId)
    .eq("cart_id", cart.id);

  if (error) throw new Error("Unable to remove cart item.");
}
