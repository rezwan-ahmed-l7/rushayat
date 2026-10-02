"use client";

import Link from "next/link";
import { useMemo } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import StatusBadge from "@/components/shared/StatusBadge";
import OrderTimeline from "@/components/shared/OrderTimeline";
import Icon from "@/components/shared/Icon";
import { LoadingState, ErrorState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import { getMockOrderByNumber } from "@/lib/mock/orders";
import { paymentArrangementLabel } from "@/lib/mock/payment";
import { useHasMounted } from "@/hooks/useHasMounted";

export default function OrderDetailContent({ orderNumber }: { orderNumber: string }) {
  const hydrated = useHasMounted();
  const order = useMemo(() => getMockOrderByNumber(orderNumber), [orderNumber]);

  if (!hydrated || !order) {
    return (
      <>
        <StorefrontHeader activeNav="account" />
        <main>
          <LoadingState label="Loading order…" />
        </main>
        <StorefrontFooter />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <StorefrontHeader activeNav="account" />
        <main className="page-shell">
          <section className="page-section">
            <div className="site-shell">
              <ErrorState
                title="Order not found"
                description={`We could not find order ${orderNumber}. It may belong to another customer, or it may not exist on this account.`}
                action={
                  <Link href="/account/orders" className="button button-primary">
                    <Icon name="package" size={13} /> Back to order history
                  </Link>
                }
              />
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  const latestPayment = order.paymentRecords[order.paymentRecords.length - 1];

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section className="page-section">
          <div className="site-shell">
            <Link href="/account/orders" className="back-link">
              <span aria-hidden="true">←</span> Back to order history
            </Link>
            <p className="eyebrow">Order {order.orderNumber}</p>
            <h1 style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {order.orderNumber}
            </h1>
            <p className="page-intro">
              Placed on{" "}
              <strong>{new Date(order.createdAt).toLocaleString()}</strong>.
              Order status, payment status and shipment status are tracked
              separately.
            </p>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 18 }}>
              <StatusBadge kind="order" status={order.orderStatus} />
              {latestPayment ? (
                <StatusBadge kind="payment" status={latestPayment.status} />
              ) : null}
              {order.shipment ? (
                <StatusBadge kind="shipment" status={order.shipment.status} />
              ) : null}
            </div>

            <div className="order-detail-grid">
              <div>
                <div className="order-detail-block">
                  <h2>Progress</h2>
                  <OrderTimeline current={order.orderStatus} createdAt={order.createdAt} />
                </div>

                <div className="order-detail-block">
                  <h2>Items</h2>
                  {order.items.map((item) => (
                    <div className="order-detail-item" key={item.slug}>
                      <img src={item.image} alt={item.name} />
                      <div className="meta">
                        <h3>{item.name}</h3>
                        <span>
                          ৳{formatBDT(item.unitPrice)} each · Qty {item.quantity}
                        </span>
                      </div>
                      <strong>৳{formatBDT(item.lineTotal)}</strong>
                    </div>
                  ))}
                </div>

                {order.paymentRecords.length > 0 ? (
                  <div className="order-detail-block">
                    <h2>Payment attempts</h2>
                    {order.paymentRecords.map((attempt) => (
                      <div className="payment-attempt" key={attempt.id}>
                        <div className="payment-attempt-header">
                          <strong>
                            ৳{formatBDT(attempt.paidAmount ?? attempt.expectedAmount)} ·{" "}
                            {attempt.method}
                          </strong>
                          <StatusBadge kind="payment" status={attempt.status} />
                        </div>
                        <div className="payment-attempt-meta">
                          {attempt.transactionId ? `Trx ${attempt.transactionId} · ` : null}
                          {attempt.senderNumber ? `Sender ${attempt.senderNumber} · ` : null}
                          {new Date(attempt.createdAt).toLocaleString()}
                        </div>
                        {attempt.rejectionReason ? (
                          <div className="payment-attempt-reason">
                            <Icon name="warning" size={11} /> Rejected:{" "}
                            {attempt.rejectionReason}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                {order.shipment ? (
                  <div className="order-detail-block">
                    <h2>Shipment</h2>
                    <div className="order-line">
                      <span>Courier</span>
                      <strong>{order.shipment.courier}</strong>
                    </div>
                    {order.shipment.trackingId ? (
                      <div className="order-line">
                        <span>Tracking ID</span>
                        <strong>{order.shipment.trackingId}</strong>
                      </div>
                    ) : null}
                    <div className="order-line subtle">
                      <span>Last update</span>
                      <strong>
                        {new Date(order.shipment.updatedAt).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                <div className="order-detail-block">
                  <h2>Totals</h2>
                  <div className="order-line subtle">
                    <span>Product subtotal</span>
                    <strong>৳{formatBDT(order.subtotal)}</strong>
                  </div>
                  {order.discount > 0 ? (
                    <div className="order-line subtle">
                      <span>Bargain discount</span>
                      <strong>−৳{formatBDT(order.discount)}</strong>
                    </div>
                  ) : null}
                  <div className="order-line subtle">
                    <span>Delivery ({order.deliveryArea})</span>
                    <strong>৳{formatBDT(order.deliveryCharge)}</strong>
                  </div>
                  <div className="order-line total">
                    <span>Total payable</span>
                    <strong>৳{formatBDT(order.finalAmount)}</strong>
                  </div>
                </div>

                <div className="order-detail-block">
                  <h2>Delivery address</h2>
                  <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6, color: "var(--brown-soft)" }}>
                    {order.address.recipientName} · {order.address.phone}
                    <br />
                    {order.address.fullAddress}, {order.address.area},{" "}
                    {order.address.district}, {order.address.division}
                    {order.address.landmark ? <> · {order.address.landmark}</> : null}
                  </p>
                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: 11,
                      color: "var(--brown-soft)",
                    }}
                  >
                    <Icon name="info" size={12} /> This address was snapshotted
                    at final confirmation. To change it after payment, contact
                    Rushayat in chat.
                  </p>
                </div>

                <div className="order-detail-block">
                  <h2>Payment arrangement</h2>
                  <p
                    style={{
                      margin: "0 0 8px",
                      fontSize: 12,
                      color: "var(--brown)",
                    }}
                  >
                    {paymentArrangementLabel(order.paymentArrangement)}
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 11,
                      color: "var(--brown-soft)",
                      lineHeight: 1.55,
                    }}
                  >
                    {order.paymentAllocations.map((allocation) => (
                      <li key={allocation.purpose}>
                        {allocation.method} ·{" "}
                        {allocation.purpose.replace(/_/g, " ").toLowerCase()} ·{" "}
                        ৳{formatBDT(allocation.expectedAmount)}
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    marginTop: 4,
                  }}
                >
                  <Link href="/chat" className="button button-primary">
                    <Icon name="chat" size={13} /> Chat with us
                  </Link>
                  <Link href="/shop" className="button">
                    <Icon name="bag" size={13} /> Continue shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}