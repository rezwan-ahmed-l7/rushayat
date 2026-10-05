export type PaymentMethod = "BKASH" | "COD";
export type PaymentPurpose = "FULL_ORDER" | "DELIVERY_ADVANCE" | "PRODUCT_COD_REMAINDER";
export type PaymentStatus = "NOT_REQUIRED" | "PENDING" | "SUBMITTED" | "VERIFIED" | "REJECTED";

export interface BkashPaymentSubmission {
  paymentId: string;
  paidAmount: number;
  transactionId: string;
  senderBkashNumber: string;
  proof: File;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  payment_method: PaymentMethod;
  payment_purpose: PaymentPurpose;
  payment_status: PaymentStatus;
  expected_amount: number;
  paid_amount: number;
  transaction_id: string | null;
  sender_bkash_number: string | null;
  rejection_reason: string | null;
}
