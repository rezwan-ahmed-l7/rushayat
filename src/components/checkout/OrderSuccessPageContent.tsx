"use client";

import Link from "next/link";
import { useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import { formatBDT } from "@/lib/catalog";
import {
  arrangementSupportsProof,
  paymentArrangementLabel,
  mockBkashMerchantNumber,
} from "@/lib/mock/payment";

type StoredOrder = {
  orderNumber: string;
  createdAt: string;
  items: Array<{
    slug: string;
    name: string;
    image: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  deliveryArea: "Inside Dhaka" | "Outside Dhaka";
  finalAmount: number;
  paymentArrangement: "FULL_BKASH" | "FULL_COD" | "PARTIAL_BKASH_COD";
  paymentAllocations: Array<{
    method: "BKASH" | "COD";
    purpose: "PRODUCT_AND_DELIVERY" | "DELIVERY_ONLY" | "PRODUCT_ONLY";
    expectedAmount: number;
  }>;
  address: {
    recipientName: string;
    phone: string;
    division: string;
    district: string;
    area: string;
    fullAddress: string;
    landmark?: string;
  };
  acknowledged: boolean;
};

export default function OrderSuccessPageContent() {
  const [order] = useState<StoredOrder | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.sessionStorage.getItem("rushayat-last-order");
      if (!raw) return null;
      return JSON.parse(raw) as StoredOrder;
    } catch {
      return null;
    }
  });

  if (!order) {
    return (
      <main className="page-shell">
        <StorefrontHeader activeNav="cart" />
        <section className="page-section">
          <div className="site-shell checkout-success">
            <h1>No recent order</h1>
            <p>We could not find a recent order on this session. Start by adding a piece to your bag and proceeding to checkout.</p>
            <Link className="button button-primary" href="/shop">Continue Shopping</Link>
          </div>
        </section>
      </main>
    );
  }

  const needsBargainFlow = order.discount > 0;
  const needProof = arrangementSupportsProof(order.paymentArrangement);

  return (
    <main className="page-shell">
      <StorefrontHeader activeNav="cart" />
      <section className="page-section checkout-success">
        <div className="site-shell">
          <div className="icon-circle" aria-hidden="true">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5L20 7" />
            </svg>
          </div>
          <p className="eyebrow">Order received</p>
          <h1>Thank you — your order is being confirmed</h1>
          <p>
            We are confirming your details in chat. Order number <strong>{order.orderNumber}</strong>.
            Availability, price, and payment proof are reviewed by Rushayat before any shipment is created.
          </p>

          <div className="notice-panel warning" style={{ maxWidth: 580, margin: "0 auto 22px" }} role="status">
            <strong>Heads up</strong>
            <span>
              This is a mock confirmation for UI development — the order has not been persisted
              to Supabase. Real confirmation requires the backend integration described in the planning documents.
            </span>
          </div>

          <div className="summary-card checkout-card">
            <h2>Order summary</h2>
            <p className="section-lede">A snapshot of what you confirmed. Final values are revalidated server-side before processing.</p>

            {order.items.map((item) => (
              <div className="checkout-product-line" key={item.slug}>
                <img src={item.image} alt={item.name} />
                <div className="meta">
                  <h3>{item.name}</h3>
                  <span>৳{formatBDT(item.unitPrice)} each · Qty {item.quantity}</span>
                </div>
                <strong>৳{formatBDT(item.lineTotal)}</strong>
              </div>
            ))}

            <div className="line subtle" style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
              <span>Product subtotal</span>
              <strong>৳{formatBDT(order.subtotal)}</strong>
            </div>
            {needsBargainFlow ? (
              <div className="line subtle" style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
                <span>Bargain discount</span>
                <strong>−৳{formatBDT(order.discount)}</strong>
              </div>
            ) : null}
            <div className="line subtle" style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
              <span>Delivery ({order.deliveryArea})</span>
              <strong>৳{formatBDT(order.deliveryCharge)}</strong>
            </div>
            <div className="line total" style={{ display: "flex", justifyContent: "space-between", padding: "12px 0" }}>
              <span>Total payable</span>
              <strong>৳{formatBDT(order.finalAmount)}</strong>
            </div>

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
              <strong style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase" }}>Delivery to</strong>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--brown-soft)" }}>
                {order.address.recipientName} · {order.address.phone}<br />
                {order.address.fullAddress}, {order.address.area}, {order.address.district}, {order.address.division}
                {order.address.landmark ? <> · {order.address.landmark}</> : null}
              </p>
            </div>

            <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
              <strong style={{ fontSize: 11, letterSpacing: ".12em", textTransform: "uppercase" }}>Payment arrangement</strong>
              <p style={{ margin: "6px 0 0", fontSize: 12, color: "var(--brown-soft)" }}>
                {paymentArrangementLabel(order.paymentArrangement)}
              </p>
              <ul style={{ margin: "6px 0 0", paddingLeft: 18, fontSize: 11, color: "var(--brown-soft)" }}>
                {order.paymentAllocations.map((allocation) => (
                  <li key={allocation.purpose} style={{ marginBottom: 4 }}>
                    {allocation.method} — {allocation.purpose.replace("_", " ").toLowerCase()} — ৳{formatBDT(allocation.expectedAmount)}
                  </li>
                ))}
              </ul>
            </div>

            {needProof ? (
              <div className="notice-panel" style={{ marginTop: 16 }}>
                <strong>Submit your bKash payment proof</strong>
                <span>
                  After paying ৳{formatBDT(order.paymentAllocations[0]?.expectedAmount ?? 0)} to {mockBkashMerchantNumber}, send your Transaction ID, sender number and a screenshot in chat. Rushayat will verify and confirm.
                </span>
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 24, flexWrap: "wrap" }}>
            <Link className="button button-primary" href="/chat">Open chat</Link>
            <Link className="button" href="/shop">Continue Shopping</Link>
            <Link className="text-link" href="/">← Back to Home</Link>
          </div>
        </div>
      </section>
    </main>
  );
}