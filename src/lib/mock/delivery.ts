/**
 * Mock delivery charge configuration.
 *
 * In production the server calculates delivery charge based on
 * business rules. The frontend MUST NEVER trust a customer-
 * supplied delivery charge.
 *
 * Until a `delivery_rates` table exists, this stand-in keeps
 * the configuration isolated in one place and labelled as mock.
 */

import { isInsideDhaka } from "./addresses";
import type { DeliveryArea } from "../types";

export type DeliveryQuote = {
  deliveryArea: DeliveryArea;
  deliveryCharge: number;
  estimatedDeliveryWindow: string;
};

const INSIDE_DHAKA_CHARGE = 80;
const OUTSIDE_DHAKA_CHARGE = 130;

export function quoteDelivery(division: string): DeliveryQuote {
  if (isInsideDhaka(division)) {
    return {
      deliveryArea: "Inside Dhaka",
      deliveryCharge: INSIDE_DHAKA_CHARGE,
      estimatedDeliveryWindow: "1–2 business days",
    };
  }
  return {
    deliveryArea: "Outside Dhaka",
    deliveryCharge: OUTSIDE_DHAKA_CHARGE,
    estimatedDeliveryWindow: "2–4 business days",
  };
}