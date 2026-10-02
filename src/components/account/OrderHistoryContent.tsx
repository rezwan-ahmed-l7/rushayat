"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import StatusBadge from "@/components/shared/StatusBadge";
import { LoadingState, EmptyState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import { mockOrders } from "@/lib/mock/orders";
import { useHasMounted } from "@/hooks/useHasMounted";
import type {
  OrderStatus,
  OrderSummary as OrderSummaryType,
} from "@/lib/types";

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
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <LoadingState label="Loading orders…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        {/* Editorial order history hero */}
        <section
          className="ed-orders-hero"
          aria-labelledby="orders-heading"
        >
          <div className="ed-orders-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={480} />
          </div>
          <div className="ed-orders-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={80} />
          </div>
          <div className="site-shell ed-orders-hero-grid">
            <div className="ed-orders-hero-meta">
              <ChapterMark number="02" label="Past & current" />
              <p>
                View past and current orders. Order status, payment
                status and shipment status are tracked separately.
              </p>
            </div>
            <div className="ed-orders-hero-title">
              <h1 id="orders-heading">
                Order <em>history.</em>
              </h1>
              <p className="ed-orders-hero-meta-row">
                A small archive of everything you&apos;ve carried
                home with you.
              </p>
            </div>
          </div>
        </section>

        <section className="ed-orders-section">
          <div className="site-shell">
            <BackToLink href="/account" align="right">
              Back to account
            </BackToLink>

            <div className="ed-orders-filters" role="tablist" aria-label="Order filter">
              {FILTERS.map((f, idx) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  className={
                    "ed-orders-filter" + (filter === f.key ? " is-active" : "")
                  }
                  onClick={() => setFilter(f.key)}
                >
                  <span className="ed-orders-filter-num">
                    0{idx + 1}
                  </span>
                  <span className="ed-orders-filter-label">{f.label}</span>
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon="package"
                title="No orders yet"
                description="When you place your first order, it will appear here."
                action={
                  <Link href="/shop" className="btn btn-primary">
                    <Icon name="bag" size={13} /> Browse the shop
                  </Link>
                }
              />
            ) : (
              <div className="ed-orders-list" aria-label="Orders">
                {filtered.map((order, idx) => (
                  <Link
                    href={`/account/orders/${order.orderNumber}`}
                    className="ed-order-row"
                    key={order.orderNumber}
                  >
                    <div className="ed-order-row-num">0{idx + 1}</div>
                    <div className="ed-order-row-body">
                      <div className="ed-order-row-head">
                        <span className="ed-order-row-num-tag">
                          {order.orderNumber}
                        </span>
                        <span className="ed-order-row-meta">
                          Placed{" "}
                          {new Date(order.createdAt).toLocaleDateString()} ·{" "}
                          {order.items.length} item
                          {order.items.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      <div
                        className="ed-order-row-thumbs"
                        aria-label="Items in this order"
                      >
                        {order.items.slice(0, 4).map((item) => (
                          <span
                            className="ed-order-row-thumb"
                            key={item.slug}
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                            />
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="ed-order-row-aside">
                      <span className="ed-order-row-amount">
                        ৳{formatBDT(order.finalAmount)}
                      </span>
                      <div className="ed-order-row-statuses">
                        <StatusBadge
                          kind="order"
                          status={order.orderStatus}
                        />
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
                      <span className="ed-order-row-detail">
                        View detail <Icon name="arrow" size={11} />
                      </span>
                    </div>
                  </Link>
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