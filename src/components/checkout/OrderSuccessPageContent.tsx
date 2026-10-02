"use client";

import Link from "next/link";
import { useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import Icon from "@/components/shared/Icon";
import OrderTimeline from "@/components/shared/OrderTimeline";
import StatusBadge from "@/components/shared/StatusBadge";
import { LoadingState } from "@/components/shared/States";
import { formatBDT } from "@/lib/catalog";
import {
  arrangementSupportsProof,
  paymentArrangementLabel,
  mockBkashMerchantNumber,
} from "@/lib/mock/payment";
import { useHasMounted } from "@/hooks/useHasMounted";
import type { OrderSummary, PaymentRecord } from "@/lib/types";

const PAYMENT_ATTEMPTS_KEY = "rushayat-payment-attempts";

type StoredOrder = OrderSummary;

function readAttempts(orderNumber: string): PaymentRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PAYMENT_ATTEMPTS_KEY);
    if (!raw) return [];
    const all = JSON.parse(raw) as Record<string, PaymentRecord[]>;
    return all[orderNumber] ?? [];
  } catch {
    return [];
  }
}

function writeAttempts(orderNumber: string, attempts: PaymentRecord[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(PAYMENT_ATTEMPTS_KEY);
    const all: Record<string, PaymentRecord[]> = raw ? JSON.parse(raw) : {};
    all[orderNumber] = attempts;
    window.localStorage.setItem(PAYMENT_ATTEMPTS_KEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

export default function OrderSuccessPageContent() {
  const hydrated = useHasMounted();
  const initialOrder = (() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.sessionStorage.getItem("rushayat-last-order");
      if (!raw) return null;
      const parsed = JSON.parse(raw) as StoredOrder;
      return {
        ...parsed,
        orderStatus: parsed.orderStatus ?? "PAYMENT_PENDING",
        paymentRecords: parsed.paymentRecords ?? [],
        shipment: parsed.shipment,
      } satisfies StoredOrder;
    } catch {
      return null;
    }
  })();
  const [order] = useState<StoredOrder | null>(initialOrder);
  const [attempts, setAttempts] = useState<PaymentRecord[]>(() =>
    initialOrder ? readAttempts(initialOrder.orderNumber) : [],
  );

  // Payment proof form state
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [proofName, setProofName] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{ sender?: string; trx?: string; amount?: string; proof?: string }>({});
  const [submitted, setSubmitted] = useState(false);

  if (!hydrated) {
    return (
      <>
        <StorefrontHeader activeNav="cart" />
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
        <StorefrontHeader activeNav="cart" />
        <main className="page-shell">
          <section className="page-section">
            <div className="site-shell checkout-success">
              <h1>No recent order</h1>
              <p>
                We could not find a recent order on this session. Start by adding a
                piece to your bag and proceeding to checkout.
              </p>
              <Link className="button button-primary" href="/shop">
                Continue Shopping
              </Link>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  const needProof = arrangementSupportsProof(order.paymentArrangement);
  const expectedAmount = order.paymentAllocations[0]?.expectedAmount ?? order.finalAmount;
  const latestPayment = attempts[attempts.length - 1];

  function submitPayment() {
    if (!order) return;
    const errors: typeof formErrors = {};
    if (!senderNumber.trim()) errors.sender = "Sender bKash number is required.";
    if (!transactionId.trim()) errors.trx = "Transaction ID is required.";
    const paid = Number(paidAmount);
    if (!Number.isFinite(paid) || paid <= 0) {
      errors.amount = "Enter the amount you sent.";
    } else if (needProof && paid < expectedAmount) {
      errors.amount = `You should send at least ৳${formatBDT(expectedAmount)}.`;
    }
    if (needProof && !proofName) {
      errors.proof = "A payment proof screenshot is required.";
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSubmitted(true);
      return;
    }
    const record: PaymentRecord = {
      id: `pay-${Date.now()}`,
      method: "BKASH",
      purpose: order.paymentAllocations[0]?.purpose ?? "PRODUCT_AND_DELIVERY",
      expectedAmount,
      paidAmount: Number(paidAmount),
      senderNumber: senderNumber.trim(),
      transactionId: transactionId.trim(),
      status: "SUBMITTED",
      createdAt: new Date().toISOString(),
    };
    const next = [...attempts, record];
    setAttempts(next);
    writeAttempts(order.orderNumber, next);
    setSenderNumber("");
    setTransactionId("");
    setPaidAmount("");
    setProofName(null);
    setFormErrors({});
    setSubmitted(false);
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="cart" />
      <main>
        <section className="page-section checkout-success">
          <div className="site-shell">
            <div
              className="icon-circle"
              aria-hidden="true"
              style={{ background: "#765339" }}
            >
              <Icon name="check" size={34} />
            </div>
            <p className="eyebrow">Order received</p>
            <h1>Thank you — your order is being confirmed</h1>
            <p>
              Order number <strong>{order.orderNumber}</strong>. Availability, price,
              and payment proof are reviewed by Rushayat before any shipment is
              created. We will message you in chat as things progress.
            </p>

            <div
              className="notice-panel warning"
              style={{ maxWidth: 580, margin: "0 auto 22px" }}
              role="status"
            >
              <strong>Heads up</strong>
              <span>
                This is a mock confirmation for UI development — the order has not
                been persisted to Supabase. Real confirmation requires the backend
                integration described in the planning documents.
              </span>
            </div>

            <div
              className="order-detail-grid"
              style={{ maxWidth: 980, margin: "0 auto", textAlign: "left" }}
            >
              <div>
                <div className="order-detail-block">
                  <h2>Order progress</h2>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                    <StatusBadge kind="order" status={order.orderStatus} />
                    <StatusBadge kind="payment" status={latestPayment?.status ?? "PENDING"} />
                    {order.shipment ? (
                      <StatusBadge kind="shipment" status={order.shipment.status} />
                    ) : null}
                  </div>
                  <OrderTimeline current={order.orderStatus} createdAt={order.createdAt} />
                </div>

                <div className="order-detail-block">
                  <h2>Items</h2>
                  {order.items.map((item) => (
                    <div className="order-detail-item" key={item.slug}>
                      <img src={item.image} alt={item.name} />
                      <div className="meta">
                        <h3>{item.name}</h3>
                        <span>৳{formatBDT(item.unitPrice)} each · Qty {item.quantity}</span>
                      </div>
                      <strong>৳{formatBDT(item.lineTotal)}</strong>
                    </div>
                  ))}
                </div>

                {needProof ? (
                  <div className="order-detail-block">
                    <h2>Submit your bKash payment</h2>
                    <p
                      style={{
                        fontSize: 12,
                        color: "var(--brown-soft)",
                        lineHeight: 1.65,
                        margin: "0 0 12px",
                      }}
                    >
                      Send <strong>৳{formatBDT(expectedAmount)}</strong> to{" "}
                      <strong>{mockBkashMerchantNumber}</strong> from your personal
                      bKash. Then enter the details below. Rushayat will verify
                      before confirming your order.
                    </p>
                    <ol
                      style={{
                        margin: "0 0 14px",
                        paddingLeft: 18,
                        fontSize: 11,
                        color: "var(--brown-soft)",
                        lineHeight: 1.6,
                      }}
                    >
                      <li>Open bKash / dial *247#</li>
                      <li>Choose Send Money</li>
                      <li>Send the exact amount to {mockBkashMerchantNumber}</li>
                      <li>Copy the Transaction ID from your confirmation SMS</li>
                      <li>Take a screenshot as payment proof</li>
                      <li>Submit the details below</li>
                    </ol>
                    <p
                      style={{
                        fontSize: 10,
                        color: "#7a4a22",
                        background: "#fbf1e6",
                        border: "1px solid rgba(160,90,40,.3)",
                        padding: "8px 10px",
                        borderRadius: 4,
                        margin: "0 0 14px",
                      }}
                    >
                      <Icon name="warning" size={12} /> Never share your bKash PIN,
                      password, or OTP with anyone — including Rushayat.
                    </p>

                    {attempts.length === 0 ? (
                      <PaymentForm
                        senderNumber={senderNumber}
                        setSenderNumber={setSenderNumber}
                        transactionId={transactionId}
                        setTransactionId={setTransactionId}
                        paidAmount={paidAmount}
                        setPaidAmount={setPaidAmount}
                        proofName={proofName}
                        setProofName={setProofName}
                        errors={formErrors}
                        showErrors={submitted}
                        expectedAmount={expectedAmount}
                        onSubmit={submitPayment}
                      />
                    ) : (
                      <div
                        className="notice-panel success"
                        style={{ marginTop: 6 }}
                        role="status"
                      >
                        <strong>Payment submitted</strong>
                        <span>
                          Your payment proof is queued for verification. We will
                          message you in chat once Rushayat has confirmed it.
                        </span>
                      </div>
                    )}

                    {attempts.length > 0 ? (
                      <div className="payment-attempts">
                        {attempts.map((attempt) => (
                          <div className="payment-attempt" key={attempt.id}>
                            <div className="payment-attempt-header">
                              <strong>
                                ৳{formatBDT(attempt.paidAmount ?? attempt.expectedAmount)} ·{" "}
                                {attempt.transactionId}
                              </strong>
                              <StatusBadge kind="payment" status={attempt.status} />
                            </div>
                            <div className="payment-attempt-meta">
                              Sender {attempt.senderNumber} ·{" "}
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
                  </div>
                ) : (
                  <div className="order-detail-block">
                    <h2>Payment arrangement</h2>
                    <p
                      style={{
                        fontSize: 12,
                        color: "var(--brown-soft)",
                        margin: "0 0 12px",
                        lineHeight: 1.6,
                      }}
                    >
                      You chose <strong>Cash on delivery</strong>. CarryBee will
                      collect <strong>৳{formatBDT(order.finalAmount)}</strong> on
                      delivery. Please keep the agreed amount ready.
                    </p>
                    <p
                      style={{
                        fontSize: 11,
                        color: "var(--brown-soft)",
                        margin: 0,
                      }}
                    >
                      <Icon name="info" size={12} /> Rushayat does not collect the
                      delivery charge. The courier keeps the delivery charge
                      according to the courier arrangement.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <div className="order-detail-block">
                  <h2>Order summary</h2>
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

                  <div className="divider" style={{ height: 1, background: "var(--line)", margin: "16px 0" }} />
                  <div
                    style={{
                      fontSize: 11,
                      letterSpacing: ".12em",
                      textTransform: "uppercase",
                      color: "var(--brown-soft)",
                    }}
                  >
                    Payment arrangement
                  </div>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12,
                      color: "var(--brown)",
                    }}
                  >
                    {paymentArrangementLabel(order.paymentArrangement)}
                  </p>
                  <ul
                    style={{
                      margin: "6px 0 0",
                      paddingLeft: 18,
                      fontSize: 11,
                      color: "var(--brown-soft)",
                      lineHeight: 1.5,
                    }}
                  >
                    {order.paymentAllocations.map((allocation) => (
                      <li key={allocation.purpose}>
                        {allocation.method} —{" "}
                        {allocation.purpose.replace(/_/g, " ").toLowerCase()} —{" "}
                        ৳{formatBDT(allocation.expectedAmount)}
                      </li>
                    ))}
                  </ul>

                  <div
                    className="divider"
                    style={{ height: 1, background: "var(--line)", margin: "16px 0" }}
                  />
                  <div
                    style={{
                      fontSize: 11,
                      letterSpacing: ".12em",
                      textTransform: "uppercase",
                      color: "var(--brown-soft)",
                    }}
                  >
                    Delivery to
                  </div>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: 12,
                      color: "var(--brown-soft)",
                      lineHeight: 1.55,
                    }}
                  >
                    {order.address.recipientName} · {order.address.phone}
                    <br />
                    {order.address.fullAddress}, {order.address.area},{" "}
                    {order.address.district}, {order.address.division}
                    {order.address.landmark ? <> · {order.address.landmark}</> : null}
                  </p>
                </div>

                <div className="order-detail-block">
                  <h2>What happens next</h2>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 12,
                      color: "var(--brown-soft)",
                      lineHeight: 1.6,
                    }}
                  >
                    <li>Rushayat reviews your order in chat</li>
                    <li>Submit your payment proof above (if applicable)</li>
                    <li>Rushayat verifies your payment</li>
                    <li>Your order is packed and shipped via CarryBee</li>
                    <li>You receive tracking updates in your account</li>
                  </ol>
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 14,
                justifyContent: "center",
                marginTop: 24,
                flexWrap: "wrap",
              }}
            >
              <Link className="button button-primary" href="/chat">
                <Icon name="chat" size={14} /> Open chat
              </Link>
              <Link className="button" href="/account/orders">
                <Icon name="package" size={14} /> View my orders
              </Link>
              <Link className="text-link" href="/shop">
                ← Continue shopping
              </Link>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}

interface PaymentFormProps {
  senderNumber: string;
  setSenderNumber: (v: string) => void;
  transactionId: string;
  setTransactionId: (v: string) => void;
  paidAmount: string;
  setPaidAmount: (v: string) => void;
  proofName: string | null;
  setProofName: (v: string | null) => void;
  errors: { sender?: string; trx?: string; amount?: string; proof?: string };
  showErrors: boolean;
  expectedAmount: number;
  onSubmit: () => void;
}

function PaymentForm({
  senderNumber,
  setSenderNumber,
  transactionId,
  setTransactionId,
  paidAmount,
  setPaidAmount,
  proofName,
  setProofName,
  errors,
  showErrors,
  expectedAmount,
  onSubmit,
}: PaymentFormProps) {
  return (
    <form
      className="payment-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      noValidate
    >
      <div className="field-grid">
        <div className={`field ${showErrors && errors.sender ? "invalid" : ""}`}>
          <span>Sender bKash number</span>
          <input
            type="tel"
            value={senderNumber}
            onChange={(e) => setSenderNumber(e.target.value)}
            placeholder="01XXXXXXXXX"
            autoComplete="off"
            aria-invalid={Boolean(showErrors && errors.sender)}
          />
          {showErrors && errors.sender ? (
            <span className="field-error">{errors.sender}</span>
          ) : null}
        </div>
        <div className={`field ${showErrors && errors.trx ? "invalid" : ""}`}>
          <span>Transaction ID</span>
          <input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
            placeholder="TRX-XXXXXXX"
            autoComplete="off"
            aria-invalid={Boolean(showErrors && errors.trx)}
          />
          {showErrors && errors.trx ? (
            <span className="field-error">{errors.trx}</span>
          ) : null}
        </div>
        <div className={`field ${showErrors && errors.amount ? "invalid" : ""}`}>
          <span>Amount you sent (৳)</span>
          <input
            inputMode="numeric"
            value={paidAmount}
            onChange={(e) => setPaidAmount(e.target.value.replace(/[^0-9]/g, ""))}
            placeholder={String(expectedAmount)}
            aria-invalid={Boolean(showErrors && errors.amount)}
          />
          {showErrors && errors.amount ? (
            <span className="field-error">{errors.amount}</span>
          ) : null}
        </div>
        <div className={`field ${showErrors && errors.proof ? "invalid" : ""}`}>
          <span>Payment proof screenshot</span>
          <label
            htmlFor="payment-proof"
            style={{
              height: 42,
              border: "1px solid var(--line)",
              background: "white",
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "0 12px",
              cursor: "pointer",
              borderRadius: 3,
              color: "var(--brown-soft)",
            }}
          >
            <Icon name="image" size={14} />
            {proofName ?? "Choose a screenshot"}
          </label>
          <input
            id="payment-proof"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setProofName(file.name);
            }}
            style={{ position: "absolute", width: 1, height: 1, opacity: 0, overflow: "hidden" }}
            aria-invalid={Boolean(showErrors && errors.proof)}
          />
          {proofName ? (
            <div className="payment-proof-preview" style={{ marginTop: 6 }}>
              <Icon name="image" size={16} /> {proofName}
            </div>
          ) : null}
          {showErrors && errors.proof ? (
            <span className="field-error">{errors.proof}</span>
          ) : null}
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="submit" className="button button-primary">
          <Icon name="send" size={13} /> Submit for verification
        </button>
        <span
          style={{
            fontSize: 10,
            color: "var(--brown-soft)",
            alignSelf: "center",
          }}
        >
          Rushayat verifies each payment manually. You will be notified in chat.
        </span>
      </div>
    </form>
  );
}

// Referenced bargain mock to keep parity with chat UI
