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
    const all: Record<string, PaymentRecord[]> = raw
      ? JSON.parse(raw)
      : {};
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

  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paidAmount, setPaidAmount] = useState("");
  const [proofName, setProofName] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{
    sender?: string;
    trx?: string;
    amount?: string;
    proof?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="cart" />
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
        <StorefrontHeader activeNav="cart" />
        <main>
          <section className="page-section">
            <div className="site-shell success-page">
              <div className="success-hero">
                <h1>No recent order</h1>
                <p>
                  We could not find a recent order on this session. Start
                  by adding a piece to your bag and proceeding to
                  checkout.
                </p>
                <Link className="btn btn-primary" href="/shop">
                  Continue Shopping
                  <Icon name="arrow" size={12} />
                </Link>
              </div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const needProof = arrangementSupportsProof(order.paymentArrangement);
  const expectedAmount =
    order.paymentAllocations[0]?.expectedAmount ?? order.finalAmount;
  const latestPayment = attempts[attempts.length - 1];

  function submitPayment() {
    if (!order) return;
    const errors: typeof formErrors = {};
    if (!senderNumber.trim())
      errors.sender = "Sender bKash number is required.";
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
        <section className="success-page">
          <div className="site-shell">
            <div className="success-hero">
              <div className="success-icon" aria-hidden="true">
                <Icon name="check" size={36} />
              </div>
              <p className="eyebrow">Order received</p>
              <h1>
                Thank you — your order is being{" "}
                <span className="text-italic">confirmed</span>
              </h1>
              <p>
                Order number <strong>{order.orderNumber}</strong>.
                Availability, price and payment proof are reviewed by
                Rushayat before any shipment is created. We will message
                you in chat as things progress.
              </p>
              <div className="order-number">{order.orderNumber}</div>

              <div
                className="notice is-warning"
                style={{ maxWidth: 580, margin: "18px auto 0" }}
                role="status"
              >
                <Icon name="warning" size={14} />
                <div>
                  <strong>Heads up</strong>
                  <span>
                    This is a mock confirmation for UI development — the
                    order has not been persisted to Supabase. Real
                    confirmation requires the backend integration
                    described in the planning documents.
                  </span>
                </div>
              </div>
            </div>

            <div className="order-detail-grid">
              <div>
                <div className="order-block">
                  <h2>Order progress</h2>
                  <div className="order-status-row">
                    <StatusBadge
                      kind="order"
                      status={order.orderStatus}
                    />
                    <StatusBadge
                      kind="payment"
                      status={latestPayment?.status ?? "PENDING"}
                    />
                    {order.shipment ? (
                      <StatusBadge
                        kind="shipment"
                        status={order.shipment.status}
                      />
                    ) : null}
                  </div>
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

                {needProof ? (
                  <div className="order-block">
                    <h2>Submit your bKash payment</h2>
                    <p className="lede">
                      Send <strong>৳{formatBDT(expectedAmount)}</strong> to{" "}
                      <strong>{mockBkashMerchantNumber}</strong> from
                      your personal bKash. Then enter the details below.
                      Rushayat will verify before confirming your order.
                    </p>

                    <div className="bkash-info" style={{ marginTop: 14 }}>
                      <div className="head">
                        <Icon name="info" size={14} />
                        <strong>Step-by-step</strong>
                      </div>
                      <ol className="steps">
                        <li>
                          <span className="num">1</span>
                          <span>Open bKash / dial *247#</span>
                        </li>
                        <li>
                          <span className="num">2</span>
                          <span>Choose Send Money</span>
                        </li>
                        <li>
                          <span className="num">3</span>
                          <span>
                            Send the exact amount to{" "}
                            {mockBkashMerchantNumber}
                          </span>
                        </li>
                        <li>
                          <span className="num">4</span>
                          <span>
                            Copy the Transaction ID from your confirmation
                            SMS
                          </span>
                        </li>
                        <li>
                          <span className="num">5</span>
                          <span>Take a screenshot as payment proof</span>
                        </li>
                        <li>
                          <span className="num">6</span>
                          <span>Submit the details below</span>
                        </li>
                      </ol>
                      <div className="warn">
                        <Icon name="warning" size={11} />
                        <span>
                          Never share your bKash PIN, password, or OTP
                          with anyone — including Rushayat.
                        </span>
                      </div>
                    </div>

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
                        className="notice is-success"
                        style={{ marginTop: 14 }}
                        role="status"
                      >
                        <Icon name="check" size={14} />
                        <div>
                          <strong>Payment submitted</strong>
                          <span>
                            Your payment proof is queued for verification.
                            We will message you in chat once Rushayat has
                            confirmed it.
                          </span>
                        </div>
                      </div>
                    )}

                    {attempts.length > 0 ? (
                      <div className="payment-attempts">
                        {attempts.map((attempt) => (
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
                                · {attempt.transactionId}
                              </strong>
                              <StatusBadge
                                kind="payment"
                                status={attempt.status}
                              />
                            </div>
                            <div className="meta">
                              Sender {attempt.senderNumber} ·{" "}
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
                  </div>
                ) : (
                  <div className="order-block">
                    <h2>Payment arrangement</h2>
                    <p className="lede">
                      You chose <strong>Cash on delivery</strong>.
                      CarryBee will collect{" "}
                      <strong>৳{formatBDT(order.finalAmount)}</strong> on
                      delivery. Please keep the agreed amount ready.
                    </p>
                    <p
                      style={{
                        fontSize: 12,
                        color: "var(--brown-mute)",
                        display: "flex",
                        gap: 6,
                        alignItems: "flex-start",
                        marginTop: 10,
                      }}
                    >
                      <Icon name="info" size={12} /> Rushayat does not
                      collect the delivery charge. The courier keeps the
                      delivery charge according to the courier
                      arrangement.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <div className="order-block">
                  <h2>Order summary</h2>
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

                  <hr className="divider-hair" />

                  <p className="micro" style={{ marginBottom: 6 }}>
                    Payment arrangement
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "var(--brown)",
                    }}
                  >
                    {paymentArrangementLabel(order.paymentArrangement)}
                  </p>
                  <ul
                    style={{
                      margin: "8px 0 0",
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

                  <hr className="divider-hair" />

                  <p className="micro" style={{ marginBottom: 6 }}>
                    Delivery to
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      color: "var(--brown)",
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
                </div>

                <div className="order-block">
                  <h2>What happens next</h2>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: 18,
                      fontSize: 13,
                      color: "var(--brown-soft)",
                      lineHeight: 1.7,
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
                marginTop: 32,
                flexWrap: "wrap",
              }}
            >
              <Link className="btn btn-primary btn-lg" href="/chat">
                <Icon name="chat" size={14} /> Open chat
              </Link>
              <Link className="btn btn-secondary" href="/account/orders">
                <Icon name="package" size={14} /> View my orders
              </Link>
              <Link className="btn btn-ghost" href="/shop">
                <Icon
                  name="arrow"
                  size={12}
                  style={{ transform: "rotate(180deg)" }}
                />{" "}
                Continue shopping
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
      <div className="payment-amount-tile">
        <div>
          <div className="label">Expected amount</div>
          <div className="amount">৳{formatBDT(expectedAmount)}</div>
        </div>
        <div className="right">
          <Icon name="info" size={12} />
          Send at least this much to{" "}
          <strong>{mockBkashMerchantNumber}</strong>
        </div>
      </div>

      <div className="field-grid">
        <div
          className={
            "field" + (showErrors && errors.sender ? " invalid" : "")
          }
        >
          <span className="field-label">Sender bKash number</span>
          <input
            className="input"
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
        <div
          className={"field" + (showErrors && errors.trx ? " invalid" : "")}
        >
          <span className="field-label">Transaction ID</span>
          <input
            className="input"
            value={transactionId}
            onChange={(e) =>
              setTransactionId(e.target.value.toUpperCase())
            }
            placeholder="TRX-XXXXXXX"
            autoComplete="off"
            aria-invalid={Boolean(showErrors && errors.trx)}
          />
          {showErrors && errors.trx ? (
            <span className="field-error">{errors.trx}</span>
          ) : null}
        </div>
        <div
          className={
            "field" + (showErrors && errors.amount ? " invalid" : "")
          }
        >
          <span className="field-label">Amount you sent (৳)</span>
          <input
            className="input"
            inputMode="numeric"
            value={paidAmount}
            onChange={(e) =>
              setPaidAmount(e.target.value.replace(/[^0-9]/g, ""))
            }
            placeholder={String(expectedAmount)}
            aria-invalid={Boolean(showErrors && errors.amount)}
          />
          {showErrors && errors.amount ? (
            <span className="field-error">{errors.amount}</span>
          ) : null}
        </div>
        <div
          className={
            "field" + (showErrors && errors.proof ? " invalid" : "")
          }
        >
          <span className="field-label">Payment proof screenshot</span>
          <label htmlFor="payment-proof" className="payment-upload-area">
            <span className="icon">
              <Icon name="image" size={16} />
            </span>
            <span className="meta">
              <strong>
                {proofName ?? "Choose a screenshot"}
              </strong>
              <span>PNG, JPG up to 10MB</span>
            </span>
          </label>
          <input
            id="payment-proof"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setProofName(file.name);
            }}
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              opacity: 0,
              overflow: "hidden",
            }}
            aria-invalid={Boolean(showErrors && errors.proof)}
          />
          {proofName ? (
            <div className="payment-upload-preview">
              <Icon name="image" size={14} /> {proofName}
            </div>
          ) : null}
          {showErrors && errors.proof ? (
            <span className="field-error">{errors.proof}</span>
          ) : null}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button type="submit" className="btn btn-primary btn-lg">
          <Icon name="send" size={13} /> Submit for verification
        </button>
        <span
          style={{
            fontSize: 12,
            color: "var(--brown-mute)",
            maxWidth: 280,
            lineHeight: 1.55,
          }}
        >
          Rushayat verifies each payment manually. You will be notified
          in chat.
        </span>
      </div>
    </form>
  );
}