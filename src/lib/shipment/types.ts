export type ShipmentStatus = "NOT_SHIPPED" | "SHIPPED" | "OUT_FOR_DELIVERY" | "DELIVERED" | "FAILED" | "RETURNED";

export interface ShipmentRecord {
  id: string; order_id: string; courier: string; consignment_id: string | null;
  delivery_charge: number; shipment_status: ShipmentStatus;
  shipped_at: string | null; delivered_at: string | null;
  created_at: string; updated_at: string;
}
