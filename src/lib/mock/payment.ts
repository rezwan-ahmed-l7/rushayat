/**
 * Mock payment configuration.
 *
 * The Rushayat business uses a bKash Merchant account.
 *
 * Payment rules (per planning docs):
 *   Inside Dhaka:
 *     - Full bKash
 *     - Full COD
 *   Outside Dhaka:
 *     - Full bKash
 *     - Delivery charge bKash + remaining product amount COD
 *
 * V1 is manual. The customer must NEVER provide:
 *   - bKash PIN
 *   - bKash OTP
 *   - bKash password
 *
 * Mock merchant number is a stand-in until real config is
 * provided by Rushayat.
 */

import { isInsideDhaka } from "./addresses";
import type {
  PaymentArrangement,
  PaymentMethod,
} from "../types";

// Local alias kept because the OrderSummary type in
// `../types` defines `paymentAllocations` inline rather than
// naming the element. We mirror that shape here so the
// builder returns the same type as the persisted record.
export type PaymentAllocation = {
  method: PaymentMethod;
  purpose: "PRODUCT_AND_DELIVERY" | "DELIVERY_ONLY" | "PRODUCT_ONLY";
  expectedAmount: number;
};

export const mockBkashMerchantNumber = "01XXX-XXXXXX (Rushayat Merchant)";
export const mockBkashInstructions = [
  "Open your bKash app or dial *247#.",
  "Choose Send Money.",
  `Send the exact amount to merchant number ${mockBkashMerchantNumber}.`,
  "Copy the Transaction ID from your confirmation SMS.",
  "Take a screenshot of the confirmation as payment proof.",
  "Submit the screenshot, Transaction ID and your sender number here.",
];

export function allowedPaymentArrangements(division: string): PaymentArrangement[] {
  if (isInsideDhaka(division)) {
    return ["FULL_BKASH", "FULL_COD"];
  }
  return ["FULL_BKASH", "PARTIAL_BKASH_COD"];
}

export function paymentArrangementLabel(arrangement: PaymentArrangement): string {
  switch (arrangement) {
    case "FULL_BKASH":
      return "Full bKash";
    case "FULL_COD":
      return "Full COD";
    case "PARTIAL_BKASH_COD":
      return "Delivery charge bKash + product amount COD";
  }
}

export function buildPaymentAllocations(
  arrangement: PaymentArrangement,
  productSubtotal: number,
  deliveryCharge: number,
): PaymentAllocation[] {
  switch (arrangement) {
    case "FULL_BKASH":
      return [
        {
          method: "BKASH",
          purpose: "PRODUCT_AND_DELIVERY",
          expectedAmount: productSubtotal + deliveryCharge,
        },
      ];
    case "FULL_COD":
      return [
        {
          method: "COD",
          purpose: "PRODUCT_AND_DELIVERY",
          expectedAmount: productSubtotal + deliveryCharge,
        },
      ];
    case "PARTIAL_BKASH_COD":
      return [
        {
          method: "BKASH",
          purpose: "DELIVERY_ONLY",
          expectedAmount: deliveryCharge,
        },
        {
          method: "COD",
          purpose: "PRODUCT_ONLY",
          expectedAmount: productSubtotal,
        },
      ];
  }
}

export function arrangementSupportsProof(arrangement: PaymentArrangement): boolean {
  return arrangement !== "FULL_COD";
}