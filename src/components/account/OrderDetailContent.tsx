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
          <section className="page-section">
            <div className="site-shell">
              <ErrorState
                title="Order not found"
                description={`We could not find order ${orderNumber}. It may belong to another customer, or it may not exist on this account.`}
                action={
                  <Link
                    href="/account/orders"
                    className="btn btn-primary"
                  >
                    <Icon name="package" size={13} /> Back to order history
                  </Link>
                }
              />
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
        <section className="page-section">
          <div className="site-shell">
            <Link href="/account/orders" className="back-link">
              <Icon
                name="arrow"
                size={12}
                style={{ transform: "rotate(180deg)" }}
              />{" "}
              Back to order history
            </Link>
            <p className="eyebrow">Order {order.orderNumber}</p>
            <h1 style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {order.orderNumber}
            </h1>
            <p className="lede">
              Placed on{" "}
              <strong>{new Date(order.createdAt).toLocaleString()}</strong>.
              Order status, payment status and shipment status are tracked
              separately.
            </p>

            <div className="order-status-row">
              <StatusBadge kind="order" status={order.orderStatus} />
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

            <div className="order-detail-grid">
              <div>
                <div className="order-block">
                  <h2>Progress</h2>
                  <OrderTimeline
                    current={order.orderStatus}
                    createdAt={order.createdAt}
                  />
                </div>

                <div className="order-block">
                  <h2>Items</h2>
                  {order.items.map((item) => (
                    <div className="order-item" key={item.slug}>
                      <img src={item.image} alt={item.name} />
                      <div className="meta">
                        <h3>{item.name}</h3>
                        <span>
                          ৳{formatBDT(item.unitPrice)} each · Qty{" "}
                          {item.quantity}
                        </span>
                      </div>
                      <strong>৳{formatBDT(item.lineTotal)}</strong>
                    </div>
                  ))}
                </div>

                {order.paymentRecords.length > 0 ? (
                  <div className="order-block">
                    <h2>Payment attempts</h2>
                    {order.paymentRecords.map((attempt) => (
                      <div
                        className="payment-attempt-card"
                        key={attempt.id}
                      >
                        <div className="head">
                          <strong>
                            ৳
                            {formatBDT(
                              attempt.paidAmount ?? attempt.expectedAmount,
                            )}{" "}
                            · {attempt.method}
                          </strong>
                          <StatusBadge
                            kind="payment"
                            status={attempt.status}
                          />
                        </div>
                        <div className="meta">
                          {attempt.transactionId
                            ? `Trx ${attempt.transactionId} · `
                            : null}
                          {attempt.senderNumber
                            ? `Sender ${attempt.senderNumber} · `
                            : null}
                          {new Date(attempt.createdAt).toLocaleString()}
                        </div>
                        {attempt.rejectionReason ? (
                          <div className="rejection">
                            <Icon name="warning" size={11} /> Rejected:{" "}
                            {attempt.rejectionReason}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}

                {order.shipment ? (
                  <div className="order-block">
                    <h2>Shipment</h2>
                    <div className="row subtle">
                      <span>Courier</span>
                      <strong>{order.shipment.courier}</strong>
                    </div>
                    {order.shipment.trackingId ? (
                      <div className="row subtle">
                        <span>Tracking ID</span>
                        <strong>{order.shipment.trackingId}</strong>
                      </div>
                    ) : null}
                    <div className="row subtle">
                      <span>Last update</span>
                      <strong>
                        {new Date(order.shipment.updatedAt).toLocaleString()}
                      </strong>
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                <div className="order-block">
                  <h2>Totals</h2>
                  <div className="row subtle">
                    <span>Product subtotal</span>
                    <strong>৳{formatBDT(order.subtotal)}</strong>
                  </div>
                  {order.discount > 0 ? (
                    <div className="row subtle">
                      <span>Bargain discount</span>
                      <strong>−৳{formatBDT(order.discount)}</strong>
                    </div>
                  ) : null}
                  <div className="row subtle">
                    <span>Delivery ({order.deliveryArea})</span>
                    <strong>৳{formatBDT(order.deliveryCharge)}</strong>
                  </div>
                  <div className="row total">
                    <span>Total payable</span>
                    <strong>৳{formatBDT(order.finalAmount)}</strong>
                  </div>
                </div>

                <div className="order-block">
                  <h2>Delivery address</h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      lineHeight: 1.65,
                      color: "var(--brown-soft)",
                    }}
                  >
                    {order.address.recipientName} · {order.address.phone}
                    <br />
                    {order.address.fullAddress}, {order.address.area},{" "}
                    {order.address.district}, {order.address.division}
                    {order.address.landmark ? (
                      <> · {order.address.landmark}</>
                    ) : null}
                  </p>
                  <div
                    className="notice"
                    style={{ marginTop: 14, padding: "10px 14px" }}
                  >
                    <Icon name="info" size={12} />
                    <span>
                      This address was snapshotted at final confirmation.
                      To change it after payment, contact Rushayat in
                      chat.
                    </span>
                  </div>
                </div>

                <div className="order-block">
                  <h2>Payment arrangement</h2>
                  <p
                    style={{
                      margin: "0 0 10px",
                      fontSize: 13,
                      color: "var(--brown)",
                    }}
                  >
                    {paymentArrangementLabel(order.paymentArrangement)}
                  </p>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 12,
                      color: "var(--brown-mute)",
                      lineHeight: 1.6,
                    }}
                  >
                    {order.paymentAllocations.map((allocation) => (
                      <li key={allocation.purpose}>
                        {allocation.method} ·{" "}
                        {allocation.purpose
                          .replace(/_/g, " ")
                          .toLowerCase()}{" "}
                        · ৳{formatBDT(allocation.expectedAmount)}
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
                  <Link href="/chat" className="btn btn-primary">
                    <Icon name="chat" size={13} /> Chat with us
                  </Link>
                  <Link href="/shop" className="btn btn-secondary">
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