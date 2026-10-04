/**
 * Shared storefront types. These are display-oriented
 * shapes used by mock data and reusable UI components.
 *
 * The actual server-side schema is authoritative
 * (see planning/02-ARCHITECTURE-DATABASE-SPEC.md) but
 * until Supabase is connected the UI uses these.
 */

export type Availability = "AVAILABLE" | "UNAVAILABLE" | "REQUESTABLE";

export type OrderStatus =
  | "PAYMENT_PENDING"
  | "PROCESSING"
  | "PACKED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "NOT_REQUIRED"
  | "PENDING"
  | "SUBMITTED"
  | "VERIFIED"
  | "REJECTED";

export type ShipmentStatus =
  | "PENDING"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED";

export type PaymentArrangement = "FULL_BKASH" | "FULL_COD" | "PARTIAL_BKASH_COD";

export type PaymentMethod = "BKASH" | "COD";

export type DeliveryArea = "Inside Dhaka" | "Outside Dhaka";

export const DELIVERY_AREAS: readonly DeliveryArea[] = [
  "Inside Dhaka",
  "Outside Dhaka",
] as const;

/**
 * Customer address.
 *
 * On the customer-facing side it carries saved-address metadata
 * (`id`, `label`, `isDefault`) so the addresses screen can list
 * and manage them. The `OrderSummary.address` snapshot keeps
 * only the contact + location fields (the rest are optional).
 */
export interface Address {
  recipientName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  fullAddress: string;
  landmark?: string;
  id?: string;
  label?: string;
  isDefault?: boolean;
}

export interface OrderItem {
  slug: string;
  /** Composite display name including the variation label. */
  name: string;
  image: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  /** Optional variation label, e.g. "Silver-tone". */
  variationName?: string;
}

export interface PaymentRecord {
  id: string;
  method: PaymentMethod;
  purpose: "PRODUCT_AND_DELIVERY" | "DELIVERY_ONLY" | "PRODUCT_ONLY";
  expectedAmount: number;
  paidAmount?: number;
  senderNumber?: string;
  transactionId?: string;
  status: PaymentStatus;
  rejectionReason?: string;
  createdAt: string;
  verifiedAt?: string;
}

export interface Shipment {
  courier: string;
  trackingId?: string;
  status: ShipmentStatus;
  updatedAt: string;
}

export interface PaymentAllocation {
  method: PaymentMethod;
  purpose: "PRODUCT_AND_DELIVERY" | "DELIVERY_ONLY" | "PRODUCT_ONLY";
  expectedAmount: number;
}

export interface OrderSummary {
  orderNumber: string;
  createdAt: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  deliveryArea: DeliveryArea;
  finalAmount: number;
  paymentArrangement: PaymentArrangement;
  paymentAllocations: PaymentAllocation[];
  paymentRecords: PaymentRecord[];
  address: Address;
  orderStatus: OrderStatus;
  shipment?: Shipment;
}