import Icon from "./Icon";
import type { OrderStatus } from "@/lib/types";

interface OrderTimelineProps {
  current: OrderStatus;
  createdAt: string;
  cancelledAt?: string;
}

interface Step {
  id: OrderStatus;
  title: string;
  description: string;
}

const STEPS: Step[] = [
  {
    id: "PAYMENT_PENDING",
    title: "Payment pending",
    description: "We confirm your payment proof in chat.",
  },
  {
    id: "PROCESSING",
    title: "Processing",
    description: "Your order is being prepared.",
  },
  {
    id: "PACKED",
    title: "Packed",
    description: "Your pieces are packed and ready for pickup.",
  },
  {
    id: "SHIPPED",
    title: "Shipped",
    description: "Handed over to the courier.",
  },
  {
    id: "OUT_FOR_DELIVERY",
    title: "Out for delivery",
    description: "The courier is delivering your order today.",
  },
  {
    id: "DELIVERED",
    title: "Delivered",
    description: "Your order has been delivered. Thank you for choosing Rushayat.",
  },
];

function currentStepIndex(status: OrderStatus): number {
  const idx = STEPS.findIndex((step) => step.id === status);
  return idx === -1 ? 0 : idx;
}

function formatRelative(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function OrderTimeline({
  current,
  createdAt,
}: OrderTimelineProps) {
  const cancelled = current === "CANCELLED";
  const currentIdx = cancelled ? -1 : currentStepIndex(current);

  return (
    <div
      className="order-timeline"
      aria-label="Order progress timeline"
      role="list"
    >
      {cancelled ? (
        <div className="timeline-row" role="listitem">
          <div className="timeline-marker failed" aria-hidden="true">
            <Icon name="x" size={12} />
          </div>
          <div className="timeline-text">
            <strong>Cancelled</strong>
            <span>This order was cancelled before processing.</span>
          </div>
        </div>
      ) : (
        STEPS.map((step, idx) => {
          const isComplete = idx < currentIdx;
          const isActive = idx === currentIdx;
          const markerClass = isComplete
            ? "timeline-marker complete"
            : isActive
              ? "timeline-marker active"
              : "timeline-marker";
          return (
            <div
              className={
                "timeline-row" + (isComplete ? " complete" : "")
              }
              role="listitem"
              key={step.id}
              aria-current={isActive ? "step" : undefined}
            >
              <div className={markerClass} aria-hidden="true">
                {isComplete ? (
                  <Icon name="check" size={12} />
                ) : isActive ? (
                  <Icon name="package" size={12} />
                ) : null}
              </div>
              <div className="timeline-text">
                <strong>{step.title}</strong>
                <span>
                  {step.description}
                  {isActive ? ` · ${formatRelative(createdAt)}` : null}
                </span>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}