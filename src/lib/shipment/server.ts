import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth/admin";
import { getAuthenticatedUser } from "@/lib/auth/server";
import type { ShipmentStatus } from "./types";

const VALID_STATUSES: readonly ShipmentStatus[] = ["NOT_SHIPPED","SHIPPED","OUT_FOR_DELIVERY","DELIVERED","FAILED","RETURNED"];

export async function createShipment(input: { orderId: string; courier?: string; consignmentId?: string | null; deliveryCharge: number }) {
  await requireAdmin();
  if (!input.orderId) throw new Error("Order ID is required.");
  if (!Number.isFinite(input.deliveryCharge) || input.deliveryCharge < 0) throw new Error("Invalid delivery charge.");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_shipment", {
    p_order_id: input.orderId, p_courier: input.courier?.trim() || "CarryBee",
    p_consignment_id: input.consignmentId?.trim() || null, p_delivery_charge: input.deliveryCharge,
  });
  if (error) throw new Error(error.message || "Unable to create shipment.");
  return data as string;
}

export async function updateShipment(input: { shipmentId: string; courier: string; consignmentId?: string | null; status: ShipmentStatus }) {
  await requireAdmin();
  if (!input.shipmentId) throw new Error("Shipment ID is required.");
  if (!VALID_STATUSES.includes(input.status)) throw new Error("Invalid shipment status.");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("update_shipment", {
    p_shipment_id: input.shipmentId, p_courier: input.courier.trim(),
    p_consignment_id: input.consignmentId?.trim() || null, p_shipment_status: input.status,
  });
  if (error) throw new Error(error.message || "Unable to update shipment.");
  return data as boolean;
}

export async function getOrderShipment(orderId: string) {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error("Authentication required.");
  if (!orderId) throw new Error("Order ID is required.");
  const supabase = await createClient();
  const { data, error } = await supabase.from("shipments")
    .select("id,order_id,courier,consignment_id,delivery_charge,shipment_status,shipped_at,delivered_at,created_at,updated_at")
    .eq("order_id", orderId).maybeSingle();
  if (error) throw new Error(error.message || "Unable to load shipment.");
  return data;
}
