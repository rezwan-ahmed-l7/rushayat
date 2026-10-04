"use client";

import Link from "next/link";
import { useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
} from "@/components/shared/Brand";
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
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");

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
          <section className="ed-success-section">
            <div className="site-shell">
              <div className="ed-success-empty">
                <BrandMonogram size={104} withShimmer />
                <h2>No recent order found.</h2>
                <p>
                  We could not find a recent order on this session.
                  Start by adding a piece to your bag and proceeding to
                  checkout — we&apos;ll be here to confirm with you.
                </p>
                <Link className="btn btn-primary" href="/shop">
                  Browse the collection <Icon name="arrow" size={12} />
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

  async function copyOrderNumber() {
    if (!order) return;
    const text = order.orderNumber;
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(text);
      } else if (typeof document !== "undefined") {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "absolute";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
      }
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("idle");
    }
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="cart" />
      <main>
        {/* Editorial success hero */}
        <section className="ed-success-hero" aria-labelledby="success-heading">
          <div className="ed-success-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="ed-success-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={120} />
          </div>
          <div className="site-shell ed-success-hero-grid">
            <div className="ed-success-hero-meta">
              <ChapterMark number="04" label="Order received" />
              <p>
                Availability, price and payment proof are reviewed by
                Rushayat before any shipment is created. We&apos;ll
                message you in chat as things progress.
              </p>
              <div className="ed-success-warn" role="status">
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
            <div className="ed-success-hero-title">
              <span className="ed-success-hero-stamp" aria-hidden="true">
                <BrandMonogram size={72} withShimmer />
              </span>
              <h1 id="success-heading">
                Thank you — your order is being{" "}
                <em>confirmed.</em>
              </h1>
              <div className="ed-success-hero-meta-row">
                <span className="ed-success-hero-num-label">
                  Order number
                </span>
                <span className="ed-success-hero-num">
                  {order.orderNumber}
                </span>
                <button
                  type="button"
                  className="ed-success-hero-copy"
                  onClick={copyOrderNumber}
                  aria-label={
                    copyState === "copied"
                      ? "Order number copied"
                      : "Copy order number"
                  }
                  aria-live="polite"
                >
                  <Icon
                    name={copyState === "copied" ? "check" : "paperclip"}
                    size={11}
                  />
                  {copyState === "copied" ? "Copied" : "Copy"}
                </button>
                <span className="ed-success-hero-divider" aria-hidden="true" />
                <span className="ed-success-hero-date">
                  {new Date(order.createdAt).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="ed-success-section">
          <div className="site-shell">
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
                  <div className="ed-success-status">
                    <span className="ed-success-status-label">Status</span>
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
                </section>

                {/* Items */}
                <section className="ed-success-card">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">02</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        Confirmed pieces
                      </span>
                      <h2>
                        Your <em>items</em>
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

                {/* bKash proof or COD notice */}
                {needProof ? (
                  <section className="ed-success-card">
                    <header className="ed-success-card-head">
                      <span className="ed-success-card-num">03</span>
                      <div>
                        <span className="ed-success-card-eyebrow">
                          Required next step
                        </span>
                        <h2>
                          Submit your <em>bKash payment</em>
                        </h2>
                      </div>
                    </header>
                    <p className="ed-success-card-lede">
                      Send <strong>৳{formatBDT(expectedAmount)}</strong> to{" "}
                      <strong>{mockBkashMerchantNumber}</strong> from
                      your personal bKash. Then enter the details
                      below. Rushayat will verify before confirming your
                      order.
                    </p>

                    <div className="ed-checkout-bkash">
                      <div className="ed-checkout-bkash-head">
                        <Icon name="info" size={14} />
                        <strong>Step-by-step</strong>
                        <span className="ed-checkout-bkash-tag">
                          Rushayat official
                        </span>
                      </div>
                      <ol className="ed-checkout-bkash-steps">
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            01
                          </span>
                          <span>Open bKash / dial *247#</span>
                        </li>
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            02
                          </span>
                          <span>Choose Send Money</span>
                        </li>
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            03
                          </span>
                          <span>
                            Send the exact amount to{" "}
                            {mockBkashMerchantNumber}
                          </span>
                        </li>
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            04
                          </span>
                          <span>
                            Copy the Transaction ID from your
                            confirmation SMS
                          </span>
                        </li>
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            05
                          </span>
                          <span>
                            Take a screenshot as payment proof
                          </span>
                        </li>
                        <li>
                          <span className="ed-checkout-bkash-step-num">
                            06
                          </span>
                          <span>Submit the details below</span>
                        </li>
                      </ol>
                      <div className="ed-checkout-bkash-warn">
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
                        className="ed-checkout-notice is-success"
                        style={{ marginTop: 18 }}
                        role="status"
                      >
                        <Icon name="check" size={16} />
                        <div>
                          <strong>Payment submitted</strong>
                          <span>
                            Your payment proof is queued for
                            verification. We will message you in chat
                            once Rushayat has confirmed it.
                          </span>
                        </div>
                      </div>
                    )}

                    {attempts.length > 0 ? (
                      <div className="ed-success-attempts">
                        {attempts.map((attempt, idx) => (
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
                                  · {attempt.transactionId}
                                </strong>
                                <StatusBadge
                                  kind="payment"
                                  status={attempt.status}
                                />
                              </div>
                              <div className="ed-success-attempt-meta">
                                Sender {attempt.senderNumber} ·{" "}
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
                    ) : null}
                  </section>
                ) : (
                  <section className="ed-success-card">
                    <header className="ed-success-card-head">
                      <span className="ed-success-card-num">03</span>
                      <div>
                        <span className="ed-success-card-eyebrow">
                          Payment arrangement
                        </span>
                        <h2>
                          <em>Cash</em> on delivery
                        </h2>
                      </div>
                    </header>
                    <p className="ed-success-card-lede">
                      You chose <strong>Cash on delivery</strong>.
                      CarryBee will collect{" "}
                      <strong>৳{formatBDT(order.finalAmount)}</strong>{" "}
                      on delivery. Please keep the agreed amount ready.
                    </p>
                    <p className="ed-success-card-foot">
                      <Icon name="info" size={12} />
                      Rushayat does not collect the delivery charge. The
                      courier keeps the delivery charge according to the
                      courier arrangement.
                    </p>
                  </section>
                )}
              </div>

              <aside className="ed-success-aside">
                {/* Summary */}
                <section className="ed-success-summary" aria-labelledby="success-summary-heading">
                  <header className="ed-cart-summary-head">
                    <span className="eyebrow">Summary</span>
                    <h2 id="success-summary-heading">
                      Order <em>summary</em>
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

                  <hr className="ed-success-rule" />

                  <span className="ed-success-eyebrow">
                    Payment arrangement
                  </span>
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

                  <hr className="ed-success-rule" />

                  <span className="ed-success-eyebrow">Delivery to</span>
                  <p className="ed-success-block">
                    {order.address.recipientName} · {order.address.phone}
                    <br />
                    {order.address.fullAddress}, {order.address.area},{" "}
                    {order.address.district}, {order.address.division}
                    {order.address.landmark ? (
                      <> · {order.address.landmark}</>
                    ) : null}
                  </p>
                </section>

                {/* What happens next */}
                <section className="ed-success-next" aria-labelledby="success-next-heading">
                  <header className="ed-success-card-head">
                    <span className="ed-success-card-num">→</span>
                    <div>
                      <span className="ed-success-card-eyebrow">
                        A short list
                      </span>
                      <h2 id="success-next-heading">
                        What happens <em>next</em>
                      </h2>
                    </div>
                  </header>
                  <ol className="ed-success-next-list">
                    <li>
                      <span className="ed-success-next-num">I</span>
                      <span>Rushayat reviews your order in chat</span>
                    </li>
                    <li>
                      <span className="ed-success-next-num">II</span>
                      <span>
                        Submit your payment proof above (if applicable)
                      </span>
                    </li>
                    <li>
                      <span className="ed-success-next-num">III</span>
                      <span>Rushayat verifies your payment</span>
                    </li>
                    <li>
                      <span className="ed-success-next-num">IV</span>
                      <span>
                        Your order is packed and shipped via CarryBee
                      </span>
                    </li>
                    <li>
                      <span className="ed-success-next-num">V</span>
                      <span>
                        You receive tracking updates in your account
                      </span>
                    </li>
                  </ol>
                  <BrandSignature text="Confirmation is a warm handshake" />
                </section>
              </aside>
            </div>

            <div className="ed-success-foot">
              <Link className="btn btn-primary btn-lg" href="/chat">
                <Icon name="chat" size={14} /> Open chat
              </Link>
              <Link
                className="btn btn-secondary"
                href="/account/orders"
              >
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
      className="ed-success-payment"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      noValidate
    >
      <div className="ed-success-payment-amount">
        <div className="ed-success-payment-amount-meta">
          <span className="ed-success-eyebrow">Expected amount</span>
          <span className="ed-success-payment-amount-num">
            ৳{formatBDT(expectedAmount)}
          </span>
        </div>
        <div className="ed-success-payment-amount-note">
          <Icon name="info" size={12} />
          Send at least this much to{" "}
          <strong>{mockBkashMerchantNumber}</strong>
        </div>
      </div>

      <div className="ed-success-payment-fields">
        <div
          className={
            "ed-checkout-field" +
            (showErrors && errors.sender ? " invalid" : "")
          }
        >
          <span className="ed-checkout-field-label">
            Sender bKash number
          </span>
          <input
            className="ed-checkout-input"
            type="tel"
            value={senderNumber}
            onChange={(e) => setSenderNumber(e.target.value)}
            placeholder="01XXXXXXXXX"
            autoComplete="off"
            aria-invalid={Boolean(showErrors && errors.sender)}
          />
          {showErrors && errors.sender ? (
            <span className="ed-checkout-field-error">
              {errors.sender}
            </span>
          ) : null}
        </div>
        <div
          className={
            "ed-checkout-field" +
            (showErrors && errors.trx ? " invalid" : "")
          }
        >
          <span className="ed-checkout-field-label">Transaction ID</span>
          <input
            className="ed-checkout-input"
            value={transactionId}
            onChange={(e) =>
              setTransactionId(e.target.value.toUpperCase())
            }
            placeholder="TRX-XXXXXXX"
            autoComplete="off"
            aria-invalid={Boolean(showErrors && errors.trx)}
          />
          {showErrors && errors.trx ? (
            <span className="ed-checkout-field-error">
              {errors.trx}
            </span>
          ) : null}
        </div>
        <div
          className={
            "ed-checkout-field" +
            (showErrors && errors.amount ? " invalid" : "")
          }
        >
          <span className="ed-checkout-field-label">
            Amount you sent (৳)
          </span>
          <input
            className="ed-checkout-input"
            inputMode="numeric"
            value={paidAmount}
            onChange={(e) =>
              setPaidAmount(e.target.value.replace(/[^0-9]/g, ""))
            }
            placeholder={String(expectedAmount)}
            aria-invalid={Boolean(showErrors && errors.amount)}
          />
          {showErrors && errors.amount ? (
            <span className="ed-checkout-field-error">
              {errors.amount}
            </span>
          ) : null}
        </div>
        <div
          className={
            "ed-checkout-field" +
            (showErrors && errors.proof ? " invalid" : "")
          }
        >
          <span className="ed-checkout-field-label">
            Payment proof screenshot
          </span>
          <label
            htmlFor="payment-proof"
            className="ed-success-payment-upload"
          >
            <span className="ed-success-payment-upload-icon" aria-hidden="true">
              <Icon name="image" size={16} />
            </span>
            <span className="ed-success-payment-upload-meta">
              <strong>{proofName ?? "Choose a screenshot"}</strong>
              <span>PNG, JPG up to 10MB</span>
            </span>
          </label>
          <input
            id="payment-proof"
            type="file"
            accept="image/*"
            className="ed-success-payment-upload-input"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setProofName(file.name);
            }}
            aria-invalid={Boolean(showErrors && errors.proof)}
          />
          {proofName ? (
            <div className="ed-success-payment-upload-preview">
              <Icon name="image" size={14} /> {proofName}
            </div>
          ) : null}
          {showErrors && errors.proof ? (
            <span className="ed-checkout-field-error">
              {errors.proof}
            </span>
          ) : null}
        </div>
      </div>

      <div className="ed-success-payment-foot">
        <button type="submit" className="btn btn-primary btn-lg">
          <Icon name="send" size={13} /> Submit for verification
        </button>
        <span className="ed-success-payment-foot-note">
          Rushayat verifies each payment manually. You will be notified
          in chat.
        </span>
      </div>
    </form>
  );
}