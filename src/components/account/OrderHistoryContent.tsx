"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import Icon from "@/components/shared/Icon";
import StatusBadge from "@/components/shared/StatusBadge";
import { LoadingState, EmptyState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import { mockOrders } from "@/lib/mock/orders";
import { useHasMounted } from "@/hooks/useHasMounted";
import type { OrderStatus, OrderSummary as OrderSummaryType } from "@/lib/types";

const FILTERS: Array<{ key: OrderStatus | "ALL"; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "PAYMENT_PENDING", label: "Payment pending" },
  { key: "PROCESSING", label: "Processing" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function OrderHistoryContent() {
  const hydrated = useHasMounted();
  const [filter, setFilter] = useState<OrderStatus | "ALL">("ALL");

  const filtered: OrderSummaryType[] = useMemo(() => {
    const sorted = [...mockOrders].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    if (filter === "ALL") return sorted;
    return sorted.filter((order) => order.orderStatus === filter);
  }, [filter]);

  if (!hydrated) {
    return (
      <>
        <StorefrontHeader activeNav="account" />
        <main>
          <LoadingState label="Loading orders…" />
        </main>
        <StorefrontFooter />
      </>
    );
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section className="page-section">
          <div className="site-shell">
            <Link href="/account" className="back-link">
              <span aria-hidden="true">←</span> Back to account
            </Link>
            <p className="eyebrow">Your orders</p>
            <h1>Order history</h1>
            <p className="page-intro">
              View past and current orders. Order status, payment status and
              shipment status are tracked separately.
            </p>

            <div className="shop-category-row" role="tablist" aria-label="Order filter">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  className={filter === f.key ? "active" : ""}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon="package"
                title="No orders yet"
                description="When you place your first order, it will appear here."
                action={
                  <Link href="/shop" className="button button-primary">
                    <Icon name="bag" size={13} /> Browse the shop
                  </Link>
                }
              />
            ) : (
              <div className="order-list" aria-label="Orders">
                {filtered.map((order) => (
                  <article className="order-row" key={order.orderNumber}>
                    <div className="order-summary-cell">
                      <Link
                        href={`/account/orders/${order.orderNumber}`}
                        className="order-number"
                      >
                        {order.orderNumber}
                      </Link>
                      <div className="order-meta">
                        Placed {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                        {order.items.length} item
                        {order.items.length === 1 ? "" : "s"} · ৳
                        {formatBDT(order.finalAmount)}
                      </div>
                      <div
                        className="order-items-preview"
                        aria-label="Items in this order"
                      >
                        {order.items.slice(0, 4).map((item) => (
                          <img
                            key={item.slug}
                            src={item.image}
                            alt={item.name}
                          />
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="order-amount">
                        ৳{formatBDT(order.finalAmount)}
                      </div>
                      <div className="order-statuses">
                        <StatusBadge kind="order" status={order.orderStatus} />
                        {order.paymentRecords[0] ? (
                          <StatusBadge
                            kind="payment"
                            status={order.paymentRecords[0].status}
                          />
                        ) : null}
                        {order.shipment ? (
                          <StatusBadge
                            kind="shipment"
                            status={order.shipment.status}
                          />
                        ) : null}
                      </div>
                      <Link
                        href={`/account/orders/${order.orderNumber}`}
                        className="text-link"
                        style={{ marginTop: 8, display: "inline-flex", fontSize: 10 }}
                      >
                        View detail →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}