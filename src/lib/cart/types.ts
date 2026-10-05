export interface CartItemRecord {
  id: string;
  cart_id: string;
  product_id: string;
  variation_id: string | null;
  quantity: number;
  unit_price_snapshot: number | null;
  created_at: string;
  updated_at: string;
}

export interface CartItemView extends CartItemRecord {
  product: {
    id: string;
    name: string;
    slug: string;
    availability_status: "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE";
    base_price: number;
    offer_price: number | null;
  };
  variation: {
    id: string;
    name: string;
    price: number;
    offer_price: number | null;
    availability: "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE";
  } | null;
}

export interface CartView {
  id: string;
  customer_id: string;
  status: "ACTIVE" | "CONVERTED" | "ABANDONED";
  items: CartItemView[];
}
