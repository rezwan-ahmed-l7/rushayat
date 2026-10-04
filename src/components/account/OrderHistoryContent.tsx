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
import { listOrdersForCustomer } from "@/lib/services/orders";
import { useHasMounted } from "@/hooks/useHasMounted";
import { safeDate, safeFormatDate } from "@/lib/safe";
import type {
  OrderStatus,
  OrderSummary as OrderSummaryType,
} from "@/lib/types";

type FilterKey = OrderStatus | "ALL";

interface FilterDef {
  key: FilterKey;
  label: string;
  shortLabel: string;
}

const FILTERS: FilterDef[] = [
  { key: "ALL", label: "All", shortLabel: "All" },
  { key: "PAYMENT_PENDING", label: "Payment pending", shortLabel: "Payment" },
  { key: "PROCESSING", label: "Processing", shortLabel: "Processing" },
  { key: "SHIPPED", label: "Shipped", shortLabel: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for delivery", shortLabel: "Out for delivery" },
  { key: "DELIVERED", label: "Delivered", shortLabel: "Delivered" },
  { key: "CANCELLED", label: "Cancelled", shortLabel: "Cancelled" },
];

function formatShortDate(iso: string): string {
  return safeFormatDate(iso, undefined, {
    day: "numeric",
    month: "short",
  });
}

export default function OrderHistoryContent() {
  const hydrated = useHasMounted();
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [query, setQuery] = useState("");

  const sortedAll = useMemo(
    () =>
      [...listOrdersForCustomer()].sort((a, b) => {
        const ta = safeDate(a.createdAt)?.getTime() ?? 0;
        const tb = safeDate(b.createdAt)?.getTime() ?? 0;
        return tb - ta;
      }),
    [],
  );

  const counts = useMemo(() => {
    const map: Record<FilterKey, number> = {
      ALL: sortedAll.length,
      PAYMENT_PENDING: 0,
      PROCESSING: 0,
      PACKED: 0,
      SHIPPED: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };
    sortedAll.forEach((order) => {
      if (order.orderStatus in map) {
        map[order.orderStatus as OrderStatus] += 1;
      }
    });
    return map;
  }, [sortedAll]);

  const filtered: OrderSummaryType[] = useMemo(() => {
    const base =
      filter === "ALL"
        ? sortedAll
        : sortedAll.filter((order) => order.orderStatus === filter);
    if (!query.trim()) return base;
    const q = query.trim().toLowerCase();
    return base.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(q) ||
        order.items.some((item) =>
          item.name.toLowerCase().includes(q),
        ),
    );
  }, [filter, query, sortedAll]);

  const totalSpent = filtered.reduce(
    (sum, order) => sum + order.finalAmount,
    0,
  );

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
              <ul className="ed-orders-hero-rail" aria-label="Order summary">
                <li>
                  <span className="ed-orders-hero-rail-num">
                    {String(sortedAll.length).padStart(2, "0")}
                  </span>
                  <span>orders placed</span>
                </li>
                <li>
                  <span className="ed-orders-hero-rail-num">
                    ৳{formatBDT(totalSpent)}
                  </span>
                  <span>showing now</span>
                </li>
              </ul>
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

            {/* Toolbar with filter tabs + search */}
            <div className="ed-orders-toolbar" role="group" aria-label="Order filters">
              <div
                className="ed-orders-filters"
                role="tablist"
                aria-label="Order status filter"
              >
                {FILTERS.map((f, idx) => (
                  <button
                    key={f.key}
                    role="tab"
                    aria-selected={filter === f.key}
                    className={
                      "ed-orders-filter" +
                      (filter === f.key ? " is-active" : "") +
                      (counts[f.key] === 0 ? " is-empty" : "")
                    }
                    onClick={() => setFilter(f.key)}
                  >
                    <span className="ed-orders-filter-num">
                      0{idx + 1}
                    </span>
                    <span className="ed-orders-filter-label">
                      {f.shortLabel}
                    </span>
                    <span className="ed-orders-filter-count" aria-hidden="true">
                      {counts[f.key]}
                    </span>
                  </button>
                ))}
              </div>
              <form
                className="ed-orders-search"
                role="search"
                onSubmit={(e) => e.preventDefault()}
              >
                <Icon name="search" size={13} aria-hidden="true" />
                <input
                  type="search"
                  name="q"
                  placeholder="Search by order number or item"
                  aria-label="Search orders"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  autoComplete="off"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="ed-orders-search-clear"
                  >
                    <Icon name="x" size={11} />
                  </button>
                ) : null}
              </form>
            </div>

            <div className="ed-orders-summary" aria-live="polite">
              {filtered.length === 0 ? (
                <span>
                  Showing 0 orders
                  {filter !== "ALL" ? ` in “${FILTERS.find((f) => f.key === filter)?.label}”` : ""}
                  {query ? ` matching “${query}”` : ""}.
                </span>
              ) : (
                <span>
                  Showing <strong>{filtered.length}</strong>{" "}
                  order{filtered.length === 1 ? "" : "s"}
                  {filter !== "ALL" ? ` in “${FILTERS.find((f) => f.key === filter)?.label}”` : ""}
                  {query ? ` · matching “${query}”` : ""} ·{" "}
                  ৳{formatBDT(totalSpent)} total
                </span>
              )}
            </div>

            {filtered.length === 0 ? (
              <EmptyState
                icon="package"
                title="No orders to show"
                description={
                  filter === "ALL" && !query
                    ? "When you place your first order, it will appear here."
                    : "Try a different filter or clear your search."
                }
                action={
                  <div className="ed-orders-empty-actions">
                    {filter !== "ALL" || query ? (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setFilter("ALL");
                          setQuery("");
                        }}
                      >
                        <Icon name="x" size={12} /> Reset filters
                      </button>
                    ) : null}
                    <Link href="/shop" className="btn btn-primary">
                      <Icon name="bag" size={13} /> Browse the shop
                    </Link>
                  </div>
                }
              />
            ) : (
              <ol className="ed-orders-list" aria-label="Orders">
                {filtered.map((order, idx) => {
                  const totalItems = order.items.reduce(
                    (s, i) => s + i.quantity,
                    0,
                  );
                  return (
                    <li key={order.orderNumber}>
                      <Link
                        href={`/account/orders/${order.orderNumber}`}
                        className="ed-order-row"
                      >
                        <div className="ed-order-row-num">
                          <span className="ed-order-row-num-num">
                            0{idx + 1}
                          </span>
                          <span className="ed-order-row-num-line" aria-hidden="true" />
                        </div>
                        <div className="ed-order-row-body">
                          <div className="ed-order-row-head">
                            <span className="ed-order-row-num-tag">
                              {order.orderNumber}
                            </span>
                            <span className="ed-order-row-meta">
                              <time dateTime={order.createdAt}>
                                Placed {formatShortDate(order.createdAt)}
                              </time>
                              <span aria-hidden="true">·</span>
                              <span>
                                {totalItems} item{totalItems === 1 ? "" : "s"}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{order.deliveryArea}</span>
                            </span>
                          </div>
                          <div
                            className="ed-order-row-thumbs"
                            aria-label={`Items in this order (${order.items.length})`}
                          >
                            {order.items.slice(0, 4).map((item) => (
                              <span
                                className="ed-order-row-thumb"
                                key={item.slug}
                              >
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  loading="lazy"
                                />
                              </span>
                            ))}
                            {order.items.length > 4 ? (
                              <span
                                className="ed-order-row-thumb is-more"
                                aria-hidden="true"
                              >
                                +{order.items.length - 4}
                              </span>
                            ) : null}
                          </div>
                          {order.shipment?.trackingId ? (
                            <p className="ed-order-row-tracking">
                              <Icon name="truck" size={10} />{" "}
                              Tracking {order.shipment.trackingId}
                            </p>
                          ) : null}
                        </div>
                        <div className="ed-order-row-aside">
                          <span className="ed-order-row-amount">
                            <span className="ed-order-row-amount-label">
                              Total
                            </span>
                            <span className="ed-order-row-amount-value">
                              ৳{formatBDT(order.finalAmount)}
                            </span>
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
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}