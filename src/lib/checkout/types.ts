export type PaymentMethod = "BKASH_FULL" | "COD_FULL" | "BKASH_DELIVERY_PLUS_COD_REMAINDER";
export type OrderStatus = "PENDING_PAYMENT" | "PAYMENT_REVIEW" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
export type DeliveryArea = "INSIDE_DHAKA" | "OUTSIDE_DHAKA";

export interface CheckoutAddress {
  recipient_name: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  full_address: string;
  landmark: string | null;
}

export interface CheckoutItem {
  product_id: string;
  variation_id: string | null;
  quantity: number;
}

export interface OrderItemSnapshot {
  product_id: string;
  variation_id: string | null;
  product_name: string;
  variation_name: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface CheckoutQuote {
  subtotal: number;
  delivery_charge: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  delivery_area: DeliveryArea;
}
