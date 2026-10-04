/**
 * Order display facade.
 *
 * Components read order data via these helpers rather than
 * importing `mockOrders` directly. Today the implementation
 * is the in-memory mock; tomorrow it will hit Supabase
 * (server-side) with the same surface.
 *
 * Server is the source of truth for order data (per planning
 * docs). Until Supabase is connected this facade simply
 * returns the same shape the server will eventually return.
 */

import { mockOrders, getMockOrderByNumber } from "../mock/orders";
import type { OrderSummary } from "../types";

/**
 * Fetch a single order by its human-readable order number
 * (e.g. "RSH-1042"). Returns `null` when not found — callers
 * render an empty-state in that case.
 */
export function getOrderByNumber(orderNumber: string): OrderSummary | null {
  return getMockOrderByNumber(orderNumber);
}

/**
 * List every order that belongs to the current customer.
 *
 * Today every mock order is treated as the current customer's;
 * once Supabase is wired in the implementation will scope by
 * `customer_id` server-side.
 */
export function listOrdersForCustomer(): OrderSummary[] {
  return mockOrders;
}