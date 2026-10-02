"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import BackLink from "@/components/shared/BackLink";
import Icon from "@/components/shared/Icon";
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
} from "@/lib/mock/payment";
import type { PaymentArrangement } from "@/lib/types";
import {
  mockBargainSettings,
  isBargainActive,
  getBargainTooltip,
} from "@/lib/mock/bargain";
import { bangladeshDivisions, mockAddresses } from "@/lib/mock/addresses";
import { useHasMounted } from "@/hooks/useHasMounted";

type FormErrors = {
  recipient?: string;
  phone?: string;
  division?: string;
  district?: string;
  area?: string;
  fullAddress?: string;
  address?: string;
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

  const [useSavedAddress, setUseSavedAddress] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(
    mockAddresses[0]?.id ?? "",
  );
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [area, setArea] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [paymentArrangementRaw, setPaymentArrangementRaw] = useState<
    PaymentArrangement | ""
  >("");
  const [paymentAttempted, setPaymentAttempted] = useState(false);

  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);
  const [bargainOpen, setBargainOpen] = useState(false);
  const [proposedDiscount, setProposedDiscount] = useState("");
  const [agreedDiscount, setAgreedDiscount] = useState(0);

  const [acknowledged, setAcknowledged] = useState(false);

  const liveDivision = useSavedAddress
    ? mockAddresses.find((address) => address.id === selectedAddressId)
        ?.division ?? ""
    : division;

  const deliveryAreaLabel: "Inside Dhaka" | "Outside Dhaka" = useMemo(
    () => (liveDivision ? detectDeliveryArea(liveDivision) : "Inside Dhaka"),
    [liveDivision],
  );

  const priceWarnings: PriceWarning[] = useMemo(() => [], []);

  const allowedArrangements: PaymentArrangement[] = useMemo(() => {
    if (!liveDivision) return [];
    return allowedPaymentArrangements(liveDivision);
  }, [liveDivision]);

  const paymentArrangement: PaymentArrangement | "" =
    paymentArrangementRaw &&
    allowedArrangements.includes(paymentArrangementRaw)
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
    return buildPaymentAllocations(
      paymentArrangement,
      totals.subtotal,
      totals.deliveryCharge,
    );
  }, [paymentArrangement, totals.subtotal, totals.deliveryCharge]);

  const summaryLines = summariseTotals(totals);

  function validateAddress(): FormErrors {
    const next: FormErrors = {};
    if (useSavedAddress) {
      if (!selectedAddressId)
        next.address = "Please select a delivery address.";
    } else {
      if (!recipientName.trim())
        next.recipient = "Recipient name is required.";
      if (!phone.trim()) next.phone = "Phone number is required.";
      if (!division.trim()) next.division = "Division is required.";
      if (!district.trim())
        next.district = "District / city is required.";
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
      next.bargain = "Your proposed bargain is still pending.";
    }
    return next;
  }

  function startBargain() {
    setBargainOpen(true);
    setProposedDiscount(
      String(Math.min(50, Math.round(agreedSubtotal * 0.05))),
    );
  }

  function proposeBargain() {
    const value = Number(proposedDiscount);
    if (!Number.isFinite(value) || value <= 0) return;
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
    const all = {
      ...addressErrors,
      ...paymentErrors,
      ...ackErrors,
      ...bargainErrors,
    };
    setErrors(all);
    setPaymentAttempted(true);
    if (Object.keys(all).length > 0) return;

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
      window.sessionStorage.setItem(
        "rushayat-last-order",
        JSON.stringify(snapshot),
      );
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
    router.push("/order-success");
  }

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="checkout" />
        <main>
          <section className="page-section">
            <div className="site-shell">
              <div className="cart-loading">Loading checkout…</div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="checkout" />
        <main>
          <section className="page-section">
            <div className="site-shell">
              <BackLink href="/cart" label="Cart" />
              <div className="state-card" style={{ marginTop: 16 }}>
                <h3>Nothing to check out</h3>
                <p>Your bag is empty. Browse the shop to add a few pieces first.</p>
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

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="checkout" />
      <main>
        <section className="checkout-section">
          <div className="site-shell">
            <BackLink href="/cart" label="Cart" />
            <div className="page-hero" style={{ padding: "24px 0 12px" }}>
              <div className="page-hero-inner">
                <p className="eyebrow">Confirm with Rushayat</p>
                <h1>
                  <span className="text-italic">Checkout</span>
                </h1>
                <p>
                  {bargainTooltip} Availability, price, and delivery
                  charge are confirmed before you pay.
                </p>
              </div>
            </div>

            <div className="checkout-steps" aria-label="Checkout steps">
              <span className="checkout-step is-active">
                <span className="step-num">1</span> Confirm details
              </span>
              <span className="checkout-step">
                <span className="step-num">2</span> Pay
              </span>
              <span className="checkout-step">
                <span className="step-num">3</span> Order
              </span>
            </div>

            {priceWarnings.length > 0 ? (
              <div
                className="notice is-warning"
                style={{ marginBottom: 18 }}
                role="status"
              >
                <Icon name="warning" size={14} />
                <div>
                  <strong>Heads up — a price changed</strong>
                  <span>
                    Since this item was added to your bag, its price has
                    been updated on the server. The amount below reflects
                    the current price.
                  </span>
                </div>
              </div>
            ) : null}

            <div className="checkout-grid">
              <div>
                <section
                  className="checkout-card"
                  aria-labelledby="checkout-items-heading"
                >
                  <h2 id="checkout-items-heading">Items in your order</h2>
                  <p className="lede">
                    A snapshot of the pieces in this order context.
                  </p>
                  <div className="checkout-items">
                    {cart.map((line) => (
                      <div className="checkout-item" key={line.slug}>
                        <img
                          src={line.product.image}
                          alt={line.product.name}
                        />
                        <div className="meta">
                          <h3>{line.product.name}</h3>
                          <span>
                            ৳{formatBDT(line.product.price)} each · Qty{" "}
                            {line.quantity}
                          </span>
                        </div>
                        <strong>৳{formatBDT(line.lineSubtotal)}</strong>
                      </div>
                    ))}
                  </div>
                </section>

                <section
                  className="checkout-card"
                  aria-labelledby="checkout-address-heading"
                >
                  <h2 id="checkout-address-heading">Delivery address</h2>
                  <p className="lede">
                    Used for this order only. The address is snapshotted
                    after final confirmation.
                  </p>

                  <label
                    className={
                      "address-toggle" +
                      (useSavedAddress ? "" : "")
                    }
                    style={{ marginBottom: 14 }}
                  >
                    <input
                      type="checkbox"
                      checked={useSavedAddress}
                      onChange={(event) =>
                        setUseSavedAddress(event.target.checked)
                      }
                    />
                    <span className="label">
                      <strong>Use a saved address</strong>
                      <span>
                        Available for registered customers. Guest
                        customers can enter a new address below.
                      </span>
                    </span>
                  </label>

                  {useSavedAddress ? (
                    <div className="field-grid">
                      <div
                        className={
                          "field" + (errors.address ? " invalid" : "")
                        }
                        style={{ gridColumn: "1 / -1" }}
                      >
                        <span className="field-label">
                          Choose saved address
                        </span>
                        <select
                          value={selectedAddressId}
                          onChange={(event) =>
                            setSelectedAddressId(event.target.value)
                          }
                          aria-invalid={Boolean(errors.address)}
                          className="input"
                        >
                          {mockAddresses.map((address) => (
                            <option key={address.id} value={address.id}>
                              {address.label} — {formatAddressShort(address)}
                            </option>
                          ))}
                        </select>
                        {errors.address ? (
                          <span className="field-error">
                            {errors.address}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="field-grid">
                      <div
                        className={
                          "field" + (errors.recipient ? " invalid" : "")
                        }
                      >
                        <span className="field-label">Recipient name</span>
                        <input
                          className="input"
                          value={recipientName}
                          onChange={(event) =>
                            setRecipientName(event.target.value)
                          }
                          placeholder="Full name"
                        />
                        {errors.recipient ? (
                          <span className="field-error">
                            {errors.recipient}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "field" + (errors.phone ? " invalid" : "")
                        }
                      >
                        <span className="field-label">Phone</span>
                        <input
                          className="input"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="01XXXXXXXXX"
                        />
                        {errors.phone ? (
                          <span className="field-error">{errors.phone}</span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "field" + (errors.division ? " invalid" : "")
                        }
                      >
                        <span className="field-label">Division</span>
                        <select
                          className="input"
                          value={division}
                          onChange={(event) =>
                            setDivision(event.target.value)
                          }
                        >
                          <option value="">Select division</option>
                          {bangladeshDivisions.map((div) => (
                            <option key={div} value={div}>
                              {div}
                            </option>
                          ))}
                        </select>
                        {errors.division ? (
                          <span className="field-error">
                            {errors.division}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "field" + (errors.district ? " invalid" : "")
                        }
                      >
                        <span className="field-label">District / city</span>
                        <input
                          className="input"
                          value={district}
                          onChange={(event) =>
                            setDistrict(event.target.value)
                          }
                        />
                        {errors.district ? (
                          <span className="field-error">
                            {errors.district}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "field" + (errors.area ? " invalid" : "")
                        }
                      >
                        <span className="field-label">Area / thana</span>
                        <input
                          className="input"
                          value={area}
                          onChange={(event) => setArea(event.target.value)}
                        />
                        {errors.area ? (
                          <span className="field-error">{errors.area}</span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "field" +
                          (errors.fullAddress ? " invalid" : "")
                        }
                        style={{ gridColumn: "1 / -1" }}
                      >
                        <span className="field-label">Full address</span>
                        <textarea
                          className="input"
                          value={fullAddress}
                          onChange={(event) =>
                            setFullAddress(event.target.value)
                          }
                          placeholder="House, road, neighborhood"
                        />
                        {errors.fullAddress ? (
                          <span className="field-error">
                            {errors.fullAddress}
                          </span>
                        ) : null}
                      </div>
                      <div className="field" style={{ gridColumn: "1 / -1" }}>
                        <span className="field-label">
                          Landmark (optional)
                        </span>
                        <input
                          className="input"
                          value={landmark}
                          onChange={(event) =>
                            setLandmark(event.target.value)
                          }
                          placeholder="Near City Hospital"
                        />
                      </div>
                    </div>
                  )}
                </section>

                <section
                  className="checkout-card"
                  aria-labelledby="checkout-payment-heading"
                >
                  <h2 id="checkout-payment-heading">
                    Payment arrangement
                  </h2>
                  <p className="lede">
                    {deliveryAreaLabel === "Inside Dhaka"
                      ? "Inside Dhaka supports full bKash or full COD."
                      : "Outside Dhaka supports full bKash, or delivery charge bKash + product amount COD."}
                  </p>

                  {allowedArrangements.length === 0 ? (
                    <div className="notice">
                      <Icon name="info" size={14} />
                      <div>
                        <strong>Choose a delivery address first</strong>
                        <span>
                          Payment options depend on your delivery
                          division.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="payment-options">
                      {allowedArrangements.map((arrangement) => (
                        <label
                          key={arrangement}
                          className={
                            "payment-option" +
                            (paymentArrangement === arrangement
                              ? " is-selected"
                              : "")
                          }
                        >
                          <input
                            type="radio"
                            name="payment"
                            value={arrangement}
                            checked={paymentArrangement === arrangement}
                            onChange={() =>
                              setPaymentArrangementRaw(arrangement)
                            }
                          />
                          <span className="label">
                            <strong>
                              {paymentArrangementLabel(arrangement)}
                            </strong>
                            {arrangement === "FULL_BKASH" ? (
                              <span>
                                Pay the full amount by bKash now. Manual
                                verification applies.
                              </span>
                            ) : null}
                            {arrangement === "FULL_COD" ? (
                              <span>
                                Pay the full amount in cash on delivery
                                through CarryBee.
                              </span>
                            ) : null}
                            {arrangement === "PARTIAL_BKASH_COD" ? (
                              <span>
                                Pay the delivery charge by bKash now;
                                remaining product amount on delivery.
                              </span>
                            ) : null}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}

                  {errors.payment ? (
                    <span
                      className="field-error"
                      style={{ marginTop: 10, display: "block" }}
                    >
                      {errors.payment}
                    </span>
                  ) : null}

                  {paymentArrangement &&
                  arrangementSupportsProof(paymentArrangement) ? (
                    <div className="bkash-info">
                      <div className="head">
                        <Icon name="info" size={14} />
                        <strong>Manual bKash instructions</strong>
                        <span className="bdt-tag">Rushayat official</span>
                      </div>
                      <div className="merchant">
                        <span className="label">Merchant number</span>
                        <span className="number">
                          {mockBkashMerchantNumber}
                        </span>
                      </div>
                      <ol className="steps">
                        {mockBkashInstructions.map((step) => (
                          <li key={step}>
                            <span className="num">·</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="warn">
                        <Icon name="warning" size={11} />
                        <span>
                          Do not share your bKash PIN, password, or OTP
                          with anyone — including Rushayat.
                        </span>
                      </div>
                    </div>
                  ) : null}

                  {paymentArrangement === "FULL_COD" ? (
                    <div className="notice" style={{ marginTop: 16 }}>
                      <Icon name="info" size={14} />
                      <div>
                        <strong>Cash on delivery</strong>
                        <span>
                          CarryBee will collect the full amount when your
                          order is delivered. Keep the agreed amount
                          ready.
                        </span>
                      </div>
                    </div>
                  ) : null}

                  {paymentArrangement === "PARTIAL_BKASH_COD" ? (
                    <div className="partial-payment-info">
                      <div className="col">
                        <strong>bKash now (delivery)</strong>
                        <span className="amount">
                          ৳{formatBDT(totals.deliveryCharge)}
                        </span>
                      </div>
                      <div className="col" style={{ textAlign: "right" }}>
                        <strong>COD on delivery (products)</strong>
                        <span className="amount">
                          ৳{formatBDT(totals.subtotal)}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </section>

                <section
                  className="checkout-card"
                  aria-labelledby="checkout-bargain-heading"
                >
                  <h2 id="checkout-bargain-heading">Bargain</h2>
                  <p className="lede">
                    {bargainActive
                      ? "Bargain is currently enabled. You may propose a discount on your product subtotal — delivery charge is not discounted."
                      : "Bargain is not enabled right now. You may still chat with us to ask questions or confirm availability."}
                  </p>

                  {bargainActive ? (
                    agreedDiscount > 0 ? (
                      <div className="notice is-success">
                        <Icon name="check" size={14} />
                        <div>
                          <strong>Bargain accepted</strong>
                          <span>
                            Rushayat accepted a ৳
                            {formatBDT(agreedDiscount)} discount on your
                            product subtotal. This is applied to your
                            totals below.
                          </span>
                        </div>
                      </div>
                    ) : bargainOpen ? (
                      <div className="bargain-prompt">
                        <strong>Propose a discount</strong>
                        <span>
                          Enter the total discount in BDT you would like
                          to propose on your product subtotal.
                        </span>
                        <div className="form-row">
                          <input
                            inputMode="numeric"
                            pattern="[0-9]*"
                            value={proposedDiscount}
                            onChange={(event) =>
                              setProposedDiscount(
                                event.target.value.replace(/[^0-9]/g, ""),
                              )
                            }
                            aria-label="Proposed discount in BDT"
                            placeholder="Discount in ৳"
                          />
                          <div className="actions">
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={proposeBargain}
                            >
                              Propose
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost"
                              onClick={cancelBargain}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                        {errors.bargain ? (
                          <span className="field-error">
                            {errors.bargain}
                          </span>
                        ) : null}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={startBargain}
                      >
                        <Icon name="info" size={12} /> Propose a bargain
                      </button>
                    )
                  ) : (
                    <div className="notice">
                      <Icon name="info" size={14} />
                      <div>
                        <strong>Bargain is disabled</strong>
                        <span>
                          Rushayat has not enabled bargain for this
                          period. Chat with us anytime to ask questions or
                          confirm availability.
                        </span>
                      </div>
                    </div>
                  )}
                </section>

                <section
                  className="checkout-card"
                  aria-labelledby="checkout-ack-heading"
                >
                  <h2 id="checkout-ack-heading">
                    No-return acknowledgement
                  </h2>
                  <p className="lede">
                    Rushayat operates a non-returnable policy. Please read
                    and acknowledge.
                  </p>

                  <label
                    className={
                      "no-return-ack" +
                      (errors.acknowledge ? " is-invalid" : "")
                    }
                  >
                    <input
                      type="checkbox"
                      checked={acknowledged}
                      onChange={(event) =>
                        setAcknowledged(event.target.checked)
                      }
                      aria-invalid={Boolean(errors.acknowledge)}
                    />
                    <span>{NO_RETURN_TEXT}</span>
                  </label>
                  {errors.acknowledge ? (
                    <span
                      className="field-error"
                      style={{ marginTop: 8, display: "block" }}
                    >
                      {errors.acknowledge}
                    </span>
                  ) : null}
                </section>
              </div>

              <aside
                className="checkout-summary"
                aria-labelledby="checkout-summary-heading"
              >
                <h2 id="checkout-summary-heading">Order summary</h2>
                <p className="lede">
                  Final price is revalidated on the server at the moment
                  of confirmation.
                </p>

                <div className="summary-list">
                  {summaryLines.map((line) => (
                    <div
                      key={line.label}
                      className={
                        "row" +
                        (line.subtle ? " subtle" : "") +
                        (line.label === "Total payable" ? " total" : "")
                      }
                    >
                      <span>{line.label}</span>
                      <strong>{line.value}</strong>
                    </div>
                  ))}
                </div>

                <p className="small-note">
                  Delivery charge: ৳{formatBDT(totals.deliveryCharge)} (
                  {totals.deliveryArea}). Final charge depends on your
                  exact area and is set by Rushayat.
                </p>

                <div className="actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-block btn-lg"
                    onClick={confirmOrder}
                  >
                    Confirm order
                    <Icon name="check" size={14} />
                  </button>
                  <Link
                    href="/cart"
                    className="btn btn-ghost btn-block"
                    style={{ justifyContent: "center" }}
                  >
                    <Icon
                      name="arrow"
                      size={12}
                      style={{ transform: "rotate(180deg)" }}
                    />{" "}
                    Back to Cart
                  </Link>
                </div>

                {paymentAttempted && Object.keys(errors).length > 0 ? (
                  <div
                    className="notice is-warning"
                    style={{ marginTop: 14 }}
                    role="alert"
                  >
                    <Icon name="warning" size={14} />
                    <div>
                      <strong>
                        Some details still need your attention
                      </strong>
                      <span>
                        Please review the highlighted fields above and
                        try again.
                      </span>
                    </div>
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