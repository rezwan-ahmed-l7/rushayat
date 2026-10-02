"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import BackLink from "@/components/shared/BackLink";
import {
  CART_STORAGE_KEY,
  calculateCheckoutTotals,
  cartSubtotal,
  detectDeliveryArea,
  formatAddressShort,
  readCart,
  resolveCart,
  summariseTotals,
  type CheckoutTotals,
  type PriceWarning,
  type ResolvedCartLine,
} from "@/lib/cart";
import { formatBDT } from "@/lib/catalog";
import {
  allowedPaymentArrangements,
  arrangementSupportsProof,
  paymentArrangementLabel,
  buildPaymentAllocations,
  mockBkashInstructions,
  mockBkashMerchantNumber,
  type PaymentArrangement,
} from "@/lib/mock/payment";
import { mockBargainSettings, isBargainActive, getBargainTooltip } from "@/lib/mock/bargain";
import { bangladeshDivisions, mockAddresses } from "@/lib/mock/addresses";
import { useHasMounted } from "@/hooks/useHasMounted";

type FormErrors = {
  recipient?: string;
  phone?: string;
  division?: string;
  district?: string;
  area?: string;
  fullAddress?: string;
  payment?: string;
  acknowledge?: string;
  bargain?: string;
};

const NO_RETURN_TEXT = "I understand that this order is non-returnable.";

export default function CheckoutPageContent() {
  const router = useRouter();
  const [cart] = useState<ResolvedCartLine[]>(() =>
    typeof window === "undefined" ? [] : resolveCart(readCart()),
  );
  const hydrated = useHasMounted();
  const agreedSubtotal = useMemo(() => cartSubtotal(cart), [cart]);

  // Address selection
  const [useSavedAddress, setUseSavedAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(mockAddresses[0]?.id ?? "");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  // Payment
  const [paymentArrangementRaw, setPaymentArrangementRaw] = useState<PaymentArrangement | "">("");
  const [paymentAttempted, setPaymentAttempted] = useState(false);

  // Bargain
  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);
  const [bargainOpen, setBargainOpen] = useState(false);
  const [proposedDiscount, setProposedDiscount] = useState("");
  const [agreedDiscount, setAgreedDiscount] = useState(0);

  // Final ack
  const [acknowledged, setAcknowledged] = useState(false);

  // Derived: current delivery division and area
  const liveDivision = useSavedAddress
    ? mockAddresses.find((address) => address.id === selectedAddressId)?.division ?? ""
    : division;

  const deliveryAreaLabel: "Inside Dhaka" | "Outside Dhaka" = useMemo(
    () => (liveDivision ? detectDeliveryArea(liveDivision) : "Inside Dhaka"),
    [liveDivision],
  );

  // Mock price validation - simulates the server revalidating the cart
  // price snapshot. In production this MUST be server-side.
  const priceWarnings: PriceWarning[] = useMemo(() => [], []);

  const allowedArrangements: PaymentArrangement[] = useMemo(() => {
    if (!liveDivision) return [];
    return allowedPaymentArrangements(liveDivision);
  }, [liveDivision]);

  // If delivery area changes and current payment is no longer allowed,
  // reset the payment selection. Derived: paymentArrangement is the raw
  // value clamped against allowedArrangements.
  const paymentArrangement: PaymentArrangement | "" =
    paymentArrangementRaw && allowedArrangements.includes(paymentArrangementRaw)
      ? paymentArrangementRaw
      : "";

  const totals: CheckoutTotals = useMemo(
    () =>
      calculateCheckoutTotals(
        cart,
        liveDivision || null,
        agreedDiscount,
        priceWarnings,
      ),
    [cart, liveDivision, agreedDiscount, priceWarnings],
  );

  const allocations = useMemo(() => {
    if (!paymentArrangement) return [];
    return buildPaymentAllocations(paymentArrangement, totals.subtotal, totals.deliveryCharge);
  }, [paymentArrangement, totals.subtotal, totals.deliveryCharge]);

  const summaryLines = summariseTotals(totals);

  function validateAddress(): FormErrors {
    const next: FormErrors = {};
    if (useSavedAddress) {
      if (!selectedAddressId) next.payment = "Please select a delivery address.";
    } else {
      if (!recipientName.trim()) next.recipient = "Recipient name is required.";
      if (!phone.trim()) next.phone = "Phone number is required.";
      if (!division.trim()) next.division = "Division is required.";
      if (!district.trim()) next.district = "District / city is required.";
      if (!area.trim()) next.area = "Area / thana is required.";
      if (!fullAddress.trim()) next.fullAddress = "Full address is required.";
    }
    return next;
  }

  function validatePayment(): FormErrors {
    const next: FormErrors = {};
    if (!paymentArrangement) {
      next.payment = "Please choose a payment arrangement.";
    }
    return next;
  }

  function validateAck(): FormErrors {
    const next: FormErrors = {};
    if (!acknowledged) {
      next.acknowledge = "Please acknowledge the no-return policy.";
    }
    return next;
  }

  function validateBargain(): FormErrors {
    const next: FormErrors = {};
    if (bargainOpen && !agreedDiscount) {
      // proposed but not accepted yet
      next.bargain = "Your proposed bargain is still pending.";
    }
    return next;
  }

  function startBargain() {
    setBargainOpen(true);
    setProposedDiscount(String(Math.min(50, Math.round(agreedSubtotal * 0.05))));
  }

  function proposeBargain() {
    const value = Number(proposedDiscount);
    if (!Number.isFinite(value) || value <= 0) return;
    // The server would normally clamp this to the maximum allowed.
    // For mock UI we accept any positive value that does not
    // exceed the subtotal.
    const capped = Math.min(value, agreedSubtotal);
    setAgreedDiscount(capped);
    setBargainOpen(false);
  }

  function cancelBargain() {
    setBargainOpen(false);
    setProposedDiscount("");
  }

  function confirmOrder() {
    const addressErrors = validateAddress();
    const paymentErrors = validatePayment();
    const ackErrors = validateAck();
    const bargainErrors = validateBargain();
    const all = { ...addressErrors, ...paymentErrors, ...ackErrors, ...bargainErrors };
    setErrors(all);
    setPaymentAttempted(true);
    if (Object.keys(all).length > 0) return;

    // Mock snapshot for the order-success page. The server would
    // create the order, order items, delivery snapshot, and payment
    // records inside a database transaction.
    const snapshot = {
      orderNumber: `RSH-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      items: cart.map((line) => ({
        slug: line.product.slug,
        name: line.product.name,
        image: line.product.image,
        unitPrice: line.product.price,
        quantity: line.quantity,
        lineTotal: line.lineSubtotal,
      })),
      subtotal: totals.subtotal,
      discount: totals.cappedDiscount,
      deliveryCharge: totals.deliveryCharge,
      deliveryArea: totals.deliveryArea,
      finalAmount: totals.finalAmount,
      paymentArrangement,
      paymentAllocations: allocations,
      address: useSavedAddress
        ? mockAddresses.find((address) => address.id === selectedAddressId)!
        : { recipientName, phone, division, district, area, fullAddress, landmark },
      acknowledged: true,
    };
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("rushayat-last-order", JSON.stringify(snapshot));
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
    router.push("/order-success");
  }


  if (!hydrated) {
    return (
      <>
        <StorefrontHeader activeNav="checkout" />
        <main className="page-shell">
          <section className="page-section">
            <div className="site-shell">
              <div className="cart-loading">Loading checkout…</div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  if (cart.length === 0) {
    return (
      <>
        <StorefrontHeader activeNav="checkout" />
        <main className="page-shell">
          <section className="page-section">
            <div className="site-shell">
              <BackLink href="/cart" label="Cart" />
              <div className="cart-empty">
                <h2>Nothing to check out</h2>
                <p>Your bag is empty. Browse the shop to add a few pieces first.</p>
                <Link className="button button-primary" href="/shop">Continue Shopping</Link>
              </div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="checkout" />
      <main>
      <section className="checkout-section">
        <div className="site-shell">
          <BackLink href="/cart" label="Cart" />
          <p className="eyebrow">Confirm with Rushayat</p>
          <h1>Checkout</h1>
          <p className="page-intro">
            {bargainTooltip} Availability, price, and delivery charge are confirmed before you pay.
          </p>

          <div className="checkout-steps" aria-label="Checkout steps">
            <span className="step active">1 · Confirm details</span>
            <span className="step">2 · Pay</span>
            <span className="step">3 · Order</span>
          </div>

          {priceWarnings.length > 0 ? (
            <div className="notice-panel warning" role="status" style={{ marginBottom: 18 }}>
              <strong>Heads up — a price changed</strong>
              <span>Since this item was added to your bag, its price has been updated on the server. The amount below reflects the current price.</span>
            </div>
          ) : null}

          <div className="checkout-grid">
            <div>
              <section className="checkout-card" aria-labelledby="checkout-items-heading">
                <h2 id="checkout-items-heading">Items in your order</h2>
                <p className="section-lede">A snapshot of the pieces in this order context.</p>
                {cart.map((line) => (
                  <div className="checkout-product-line" key={line.slug}>
                    <img src={line.product.image} alt={line.product.name} />
                    <div className="meta">
                      <h3>{line.product.name}</h3>
                      <span>৳{formatBDT(line.product.price)} each · Qty {line.quantity}</span>
                    </div>
                    <strong>৳{formatBDT(line.lineSubtotal)}</strong>
                  </div>
                ))}
              </section>

              <section className="checkout-card" aria-labelledby="checkout-address-heading">
                <h2 id="checkout-address-heading">Delivery address</h2>
                <p className="section-lede">Used for this order only. The address is snapshotted after final confirmation.</p>

                <div className="checkbox-row" style={{ marginBottom: 14 }}>
                  <input
                    id="use-saved"
                    type="checkbox"
                    checked={useSavedAddress}
                    onChange={(event) => setUseSavedAddress(event.target.checked)}
                  />
                  <label htmlFor="use-saved">
                    <strong>Use a saved address</strong>
                    <span>Available for registered customers. Guest customers can enter a new address below.</span>
                  </label>
                </div>

                {useSavedAddress ? (
                  <div className="field-grid">
                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <span>Choose saved address</span>
                      <select
                        value={selectedAddressId}
                        onChange={(event) => setSelectedAddressId(event.target.value)}
                        aria-invalid={Boolean(errors.payment)}
                      >
                        {mockAddresses.map((address) => (
                          <option key={address.id} value={address.id}>
                            {address.label} — {formatAddressShort(address)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="field-grid">
                    <div className={`field ${errors.recipient ? "invalid" : ""}`}>
                      <span>Recipient name</span>
                      <input value={recipientName} onChange={(event) => setRecipientName(event.target.value)} placeholder="Full name" />
                      {errors.recipient ? <span className="field-error">{errors.recipient}</span> : null}
                    </div>
                    <div className={`field ${errors.phone ? "invalid" : ""}`}>
                      <span>Phone</span>
                      <input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01XXXXXXXXX" />
                      {errors.phone ? <span className="field-error">{errors.phone}</span> : null}
                    </div>
                    <div className={`field ${errors.division ? "invalid" : ""}`}>
                      <span>Division</span>
                      <select value={division} onChange={(event) => setDivision(event.target.value)}>
                        <option value="">Select division</option>
                        {bangladeshDivisions.map((div) => (
                          <option key={div} value={div}>{div}</option>
                        ))}
                      </select>
                      {errors.division ? <span className="field-error">{errors.division}</span> : null}
                    </div>
                    <div className={`field ${errors.district ? "invalid" : ""}`}>
                      <span>District / city</span>
                      <input value={district} onChange={(event) => setDistrict(event.target.value)} />
                      {errors.district ? <span className="field-error">{errors.district}</span> : null}
                    </div>
                    <div className={`field ${errors.area ? "invalid" : ""}`}>
                      <span>Area / thana</span>
                      <input value={area} onChange={(event) => setArea(event.target.value)} />
                      {errors.area ? <span className="field-error">{errors.area}</span> : null}
                    </div>
                    <div className={`field ${errors.fullAddress ? "invalid" : ""}`} style={{ gridColumn: "1 / -1" }}>
                      <span>Full address</span>
                      <textarea
                        value={fullAddress}
                        onChange={(event) => setFullAddress(event.target.value)}
                        placeholder="House, road, neighborhood"
                      />
                      {errors.fullAddress ? <span className="field-error">{errors.fullAddress}</span> : null}
                    </div>
                    <div className="field" style={{ gridColumn: "1 / -1" }}>
                      <span>Landmark (optional)</span>
                      <input value={landmark} onChange={(event) => setLandmark(event.target.value)} placeholder="Near City Hospital" />
                    </div>
                  </div>
                )}
              </section>

              <section className="checkout-card" aria-labelledby="checkout-payment-heading">
                <h2 id="checkout-payment-heading">Payment arrangement</h2>
                <p className="section-lede">
                  {deliveryAreaLabel === "Inside Dhaka"
                    ? "Inside Dhaka supports full bKash or full COD."
                    : "Outside Dhaka supports full bKash, or delivery charge bKash + product amount COD."}
                </p>

                {allowedArrangements.length === 0 ? (
                  <div className="notice-panel">
                    <strong>Choose a delivery address first</strong>
                    <span>Payment options depend on your delivery division.</span>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {allowedArrangements.map((arrangement) => (
                      <label
                        key={arrangement}
                        className={"radio-row" + (paymentArrangement === arrangement ? " selected" : "")}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={arrangement}
                          checked={paymentArrangement === arrangement}
                          onChange={() => setPaymentArrangementRaw(arrangement)}
                        />
                        <span>
                          <strong>{paymentArrangementLabel(arrangement)}</strong>
                          {arrangement === "FULL_BKASH" ? (
                            <span>Pay the full amount by bKash now. Manual verification applies.</span>
                          ) : null}
                          {arrangement === "FULL_COD" ? (
                            <span>Pay the full amount in cash on delivery through CarryBee.</span>
                          ) : null}
                          {arrangement === "PARTIAL_BKASH_COD" ? (
                            <span>Pay the delivery charge by bKash now; remaining product amount on delivery.</span>
                          ) : null}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {errors.payment ? (
                  <span className="field-error" style={{ marginTop: 10, display: "block" }}>{errors.payment}</span>
                ) : null}

                {paymentArrangement && arrangementSupportsProof(paymentArrangement) ? (
                  <div className="notice-panel" style={{ marginTop: 16 }}>
                    <strong>Manual bKash instructions</strong>
                    <span>Send the expected amount to <strong>{mockBkashMerchantNumber}</strong> from your personal bKash. After paying you will submit the Transaction ID and a screenshot on the order page.</span>
                    <ol style={{ margin: "8px 0 0", paddingLeft: 18, color: "var(--brown-soft)" }}>
                      {mockBkashInstructions.map((step) => (
                        <li key={step} style={{ marginBottom: 4 }}>{step}</li>
                      ))}
                    </ol>
                    <span style={{ display: "block", marginTop: 8 }}>
                      Do not share your bKash PIN, password, or OTP with anyone — including Rushayat.
                    </span>
                  </div>
                ) : null}

                {paymentArrangement === "FULL_COD" ? (
                  <div className="notice-panel" style={{ marginTop: 16 }}>
                    <strong>Cash on delivery</strong>
                    <span>CarryBee will collect the full amount when your order is delivered. Keep the agreed amount ready.</span>
                  </div>
                ) : null}

                {paymentArrangement === "PARTIAL_BKASH_COD" ? (
                  <div className="notice-panel" style={{ marginTop: 16 }}>
                    <strong>Partial payment — what you pay now</strong>
                    <span>
                      ৳{formatBDT(totals.deliveryCharge)} bKash now (delivery charge advance). ৳
                      {formatBDT(totals.subtotal)} COD on delivery (product amount).
                    </span>
                  </div>
                ) : null}
              </section>

              <section className="checkout-card" aria-labelledby="checkout-bargain-heading">
                <h2 id="checkout-bargain-heading">Bargain</h2>
                <p className="section-lede">
                  {bargainActive
                    ? "Bargain is currently enabled. You may propose a discount on your product subtotal — delivery charge is not discounted."
                    : "Bargain is not enabled right now. You may still chat with us to ask questions or confirm availability."}
                </p>

                {bargainActive ? (
                  agreedDiscount > 0 ? (
                    <div className="bargain-card">
                      <strong>Bargain accepted</strong>
                      <span>Rushayat accepted a ৳{formatBDT(agreedDiscount)} discount on your product subtotal. This is applied to your totals below.</span>
                    </div>
                  ) : bargainOpen ? (
                    <div className="bargain-card">
                      <strong>Propose a discount</strong>
                      <span>Enter the total discount in BDT you would like to propose on your product subtotal.</span>
                      <div className="button-row">
                        <input
                          inputMode="numeric"
                          pattern="[0-9]*"
                          value={proposedDiscount}
                          onChange={(event) => setProposedDiscount(event.target.value.replace(/[^0-9]/g, ""))}
                          aria-label="Proposed discount in BDT"
                        />
                        <button type="button" className="button button-primary" onClick={proposeBargain}>Propose</button>
                        <button type="button" className="button" onClick={cancelBargain}>Cancel</button>
                      </div>
                      {errors.bargain ? <span className="field-error">{errors.bargain}</span> : null}
                    </div>
                  ) : (
                    <button type="button" className="button" onClick={startBargain}>
                      Propose a bargain
                    </button>
                  )
                ) : (
                  <div className="notice-panel">
                    <strong>Bargain is disabled</strong>
                    <span>Rushayat has not enabled bargain for this period. Chat with us anytime to ask questions or confirm availability.</span>
                  </div>
                )}
              </section>

              <section className="checkout-card" aria-labelledby="checkout-ack-heading">
                <h2 id="checkout-ack-heading">No-return acknowledgement</h2>
                <p className="section-lede">Rushayat operates a non-returnable policy. Please read and acknowledge.</p>

                <div className={"checkbox-row" + (errors.acknowledge ? " invalid" : "")}>
                  <input
                    id="no-return-ack"
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(event) => setAcknowledged(event.target.checked)}
                    aria-invalid={Boolean(errors.acknowledge)}
                  />
                  <label htmlFor="no-return-ack">{NO_RETURN_TEXT}</label>
                </div>
                {errors.acknowledge ? (
                  <span className="field-error" style={{ marginTop: 8, display: "block" }}>{errors.acknowledge}</span>
                ) : null}
              </section>
            </div>

            <aside className="checkout-summary" aria-labelledby="checkout-summary-heading">
              <h2 id="checkout-summary-heading">Order summary</h2>
              <p className="section-lede">Final price is revalidated on the server at the moment of confirmation.</p>

              {summaryLines.map((line) => (
                <div key={line.label} className={"line" + (line.subtle ? " subtle" : "") + (line.label === "Total payable" ? " total" : "")}>
                  <span>{line.label}</span>
                  <strong>{line.value}</strong>
                </div>
              ))}

              <p className="small-note">
                Delivery charge: ৳{formatBDT(totals.deliveryCharge)} ({totals.deliveryArea}). Final charge depends on your exact area and is set by Rushayat.
              </p>

              <div className="checkout-actions">
                <button type="button" className="button button-primary" onClick={confirmOrder}>
                  Confirm order
                </button>
                <Link className="text-link" href="/cart">← Back to Cart</Link>
              </div>

              {paymentAttempted && Object.keys(errors).length > 0 ? (
                <div className="notice-panel warning" style={{ marginTop: 14 }} role="alert">
                  <strong>Some details still need your attention</strong>
                  <span>Please review the highlighted fields above and try again.</span>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
      </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}