import Icon from "./Icon";
import type { OrderStatus, PaymentStatus, ShipmentStatus } from "@/lib/types";

/**
 * Status badge for order / payment / shipment.
 * Color cues are supplemented by text and (where useful) an
 * icon, so the UI does not rely on color alone.
 */

interface StatusBadgeProps {
  kind: "order" | "payment" | "shipment";
  status: OrderStatus | PaymentStatus | ShipmentStatus | string;
  label?: string;
}

function paymentClass(status: string): string {
  switch (status) {
    case "VERIFIED":
      return "is-paid";
    case "SUBMITTED":
      return "is-pending";
    case "PENDING":
      return "is-pending";
    case "REJECTED":
      return "is-rejected";
    case "NOT_REQUIRED":
      return "is-cancelled";
    default:
      return "";
  }
}

function orderClass(status: string): string {
  switch (status) {
    case "PAYMENT_PENDING":
      return "is-pending";
    case "PROCESSING":
      return "is-processing";
    case "PACKED":
      return "is-processing";
    case "SHIPPED":
      return "is-shipped";
    case "OUT_FOR_DELIVERY":
      return "is-shipped";
    case "DELIVERED":
      return "is-delivered";
    case "CANCELLED":
      return "is-cancelled";
    default:
      return "";
  }
}

function shipmentClass(status: string): string {
  switch (status) {
    case "PENDING":
      return "is-pending";
    case "PICKED_UP":
      return "is-processing";
    case "IN_TRANSIT":
      return "is-shipped";
    case "OUT_FOR_DELIVERY":
      return "is-shipped";
    case "DELIVERED":
      return "is-delivered";
    case "FAILED":
      return "is-rejected";
    default:
      return "";
  }
}

export default function StatusBadge({ kind, status, label }: StatusBadgeProps) {
  const className =
    kind === "order"
      ? orderClass(status)
      : kind === "payment"
        ? paymentClass(status)
        : shipmentClass(status);
  return (
    <span className={`status-pill ${className}`.trim()}>
      <Icon
        name={
          status === "VERIFIED" || status === "DELIVERED"
            ? "check"
            : status === "REJECTED" || status === "FAILED"
              ? "x"
              : status === "SHIPPED" || status === "IN_TRANSIT" || status === "OUT_FOR_DELIVERY"
                ? "truck"
                : status === "PROCESSING" || status === "PACKED" || status === "PICKED_UP"
                  ? "package"
                  : "info"
        }
        size={11}
      />
      <span className="status-pill-label">
        {label ?? status.replace(/_/g, " ").toLowerCase()}
      </span>
    </span>
  );
}