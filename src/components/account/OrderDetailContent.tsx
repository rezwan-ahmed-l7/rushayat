"use client";

import Link from "next/link";
import { useMemo } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import StatusBadge from "@/components/shared/StatusBadge";
import OrderTimeline from "@/components/shared/OrderTimeline";
import Icon from "@/components/shared/Icon";
import { LoadingState, ErrorState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import { getMockOrderByNumber } from "@/lib/mock/orders";
import { paymentArrangementLabel } from "@/lib/mock/payment";
import { useHasMounted } from "@/hooks/useHasMounted";

export default function OrderDetailContent({
  orderNumber,
}: {
  orderNumber: string;
}) {
  const hydrated = useHasMounted();
  const order = useMemo(
    () => getMockOrderByNumber(orderNumber),
    [orderNumber],
  );

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <LoadingState label="Loading order…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <section className="ed-order-detail-section">
            <div className="site-shell">
              <div className="ed-cart-empty">
                <BrandMonogram size={80} withShimmer />
                <h2>Order not found.</h2>
                <p>
                  We could not find order {orderNumber}. It may belong
                  to another customer, or it may not exist on this
                  account.
                </p>
                <Link
                  href="/account/orders"
                  className="btn btn-primary"
                >
                  <Icon name="package" size={13} /> Back to order history
                </Link>
              </div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const latestPayment =
    order.paymentRecords[order.paymentRecords.length - 1];

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        {/* Editorial order detail hero */}
        <section className="ed-order-detail-hero" aria-labelledby="order-detail-heading">
          <div className="ed-order-detail-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={460} />
          </div>
          <div className="ed-order-detail-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={72} />
          </div>
          <div className="site-shell ed-order-detail-hero-grid">
            <div className="ed-order-detail-hero-meta">
              <ChapterMark number="03" label="Order snapshot" />
              <p>
                Order status, payment status and shipment status are
                tracked separately — each piece of this order has its
                own rhythm.
              </p>
              <div className="ed-success-status" aria-label="Order status">
                <StatusBadge
                  kind="order"
                  status={order.orderStatus}
                />
                {latestPayment ? (
                  <StatusBadge
                    kind="payment"
                    status={latestPayment.status}
                  />
                ) : null}
                {order.shipment ? (
                  <StatusBadge
                    kind="shipment"
                    status={order.shipment.status}
                  />
                ) : null}
              </div>
            </div>
            <div className="ed-order-detail-hero-title">
              <h1 id="order-detail-heading">
                {order.orderNumber}
              </h1>
              <p className="ed-order-detail-hero-meta-row">
                Placed on{" "}
                <strong>
                  {new Date(order.createdAt).toLocaleString()}
                </strong>
                .
              </p>
            </div>
          </div>
        </section>

        <section className="ed-order-detail-section">
          <div className="site-shell">
            <BackToLink href="/account/orders" align="right">
              Back to order history
            </BackToLink>

            <div className="ed-success-grid">
              <div className="ed-success-stack">
                {/* Progress */}
                <section className="ed-success-card">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">01</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        Where it stands
                      </span>
                      <h2>
                        Order <em>progress</em>
                      </h2>
                    </div>
                  </header>
                  <OrderTimeline
                    current={order.orderStatus}
                    createdAt={order.createdAt}
                  />
                </section>

                {/* Items */}
                <section className="ed-success-card">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">02</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        What you ordered
                      </span>
                      <h2>
                        <em>Items</em>
                      </h2>
                    </div>
                  </header>
                  <div className="ed-success-items">
                    {order.items.map((item, idx) => (
                      <article className="ed-success-item" key={item.slug}>
                        <span className="ed-success-item-num">
                          0{idx + 1}
                        </span>
                        <div className="ed-success-item-image">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="ed-success-item-meta">
                          <span className="ed-success-item-name">
                            {item.name}
                          </span>
                          <span className="ed-success-item-unit">
                            ৳{formatBDT(item.unitPrice)} each · Qty{" "}
                            {item.quantity}
                          </span>
                        </div>
                        <div className="ed-success-item-total">
                          ৳{formatBDT(item.lineTotal)}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Payment attempts */}
                {order.paymentRecords.length > 0 ? (
                  <section className="ed-success-card">
                    <header className="ed-success-card-head">
                      <span className="ed-success-card-num">03</span>
                      <div>
                        <span className="ed-success-card-eyebrow">
                          History
                        </span>
                        <h2>
                          Payment <em>attempts</em>
                        </h2>
                      </div>
                    </header>
                    <div className="ed-success-attempts">
                      {order.paymentRecords.map((attempt, idx) => (
                        <article
                          className="ed-success-attempt"
                          key={attempt.id}
                        >
                          <span className="ed-success-attempt-num">
                            0{idx + 1}
                          </span>
                          <div className="ed-success-attempt-body">
                            <div className="ed-success-attempt-head">
                              <strong>
                                ৳
                                {formatBDT(
                                  attempt.paidAmount ??
                                    attempt.expectedAmount,
                                )}{" "}
                                · {attempt.method}
                              </strong>
                              <StatusBadge
                                kind="payment"
                                status={attempt.status}
                              />
                            </div>
                            <div className="ed-success-attempt-meta">
                              {attempt.transactionId
                                ? `Trx ${attempt.transactionId} · `
                                : null}
                              {attempt.senderNumber
                                ? `Sender ${attempt.senderNumber} · `
                                : null}
                              {new Date(
                                attempt.createdAt,
                              ).toLocaleString()}
                            </div>
                            {attempt.rejectionReason ? (
                              <div className="ed-success-attempt-reject">
                                <Icon name="warning" size={11} />{" "}
                                Rejected: {attempt.rejectionReason}
                              </div>
                            ) : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ) : null}

                {/* Shipment */}
                {order.shipment ? (
                  <section className="ed-success-card">
                    <header className="ed-success-card-head">
                      <span className="ed-success-card-num">04</span>
                      <div>
                        <span className="ed-success-card-eyebrow">
                          In motion
                        </span>
                        <h2>
                          <em>Shipment</em>
                        </h2>
                      </div>
                    </header>
                    <ul className="ed-success-list">
                      <li>
                        <span>Courier</span>
                        <span>{order.shipment.courier}</span>
                      </li>
                      {order.shipment.trackingId ? (
                        <li>
                          <span>Tracking ID</span>
                          <span>{order.shipment.trackingId}</span>
                        </li>
                      ) : null}
                      <li>
                        <span>Last update</span>
                        <span>
                          {new Date(
                            order.shipment.updatedAt,
                          ).toLocaleString()}
                        </span>
                      </li>
                    </ul>
                  </section>
                ) : null}
              </div>

              <aside className="ed-success-aside">
                {/* Totals */}
                <section className="ed-success-summary">
                  <header className="ed-cart-summary-head">
                    <span className="eyebrow">Summary</span>
                    <h2>
                      Order <em>totals</em>
                    </h2>
                  </header>
                  <ul className="ed-cart-summary-list">
                    <li>
                      <span>Product subtotal</span>
                      <strong>৳{formatBDT(order.subtotal)}</strong>
                    </li>
                    {order.discount > 0 ? (
                      <li className="subtle">
                        <span>Bargain discount</span>
                        <strong>−৳{formatBDT(order.discount)}</strong>
                      </li>
                    ) : null}
                    <li className="subtle">
                      <span>Delivery ({order.deliveryArea})</span>
                      <strong>৳{formatBDT(order.deliveryCharge)}</strong>
                    </li>
                    <li className="total">
                      <span>Total payable</span>
                      <strong>৳{formatBDT(order.finalAmount)}</strong>
                    </li>
                  </ul>
                </section>

                {/* Delivery */}
                <section className="ed-success-card">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">→</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        Where it went
                      </span>
                      <h2>
                        Delivery <em>address</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-success-block">
                    {order.address.recipientName} · {order.address.phone}
                    <br />
                    {order.address.fullAddress}, {order.address.area},{" "}
                    {order.address.district}, {order.address.division}
                    {order.address.landmark ? (
                      <> · {order.address.landmark}</>
                    ) : null}
                  </p>
                  <div className="ed-checkout-notice">
                    <Icon name="info" size={12} />
                    <div>
                      <strong>Snapshot at confirmation</strong>
                      <span>
                        This address was snapshotted at final
                        confirmation. To change it after payment,
                        contact Rushayat in chat.
                      </span>
                    </div>
                  </div>
                </section>

                {/* Payment arrangement */}
                <section className="ed-success-card">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">৳</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        Arrangement
                      </span>
                      <h2>
                        Payment <em>method</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-success-block">
                    {paymentArrangementLabel(order.paymentArrangement)}
                  </p>
                  <ul className="ed-success-list">
                    {order.paymentAllocations.map((allocation) => (
                      <li key={allocation.purpose}>
                        <span>{allocation.method}</span>
                        <span>
                          {allocation.purpose
                            .replace(/_/g, " ")
                            .toLowerCase()}{" "}
                          · ৳{formatBDT(allocation.expectedAmount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                <div className="ed-account-actions">
                  <Link href="/chat" className="btn btn-primary">
                    <Icon name="chat" size={13} /> Chat with us
                  </Link>
                  <Link href="/shop" className="btn btn-secondary">
                    <Icon name="bag" size={13} /> Continue shopping
                  </Link>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}