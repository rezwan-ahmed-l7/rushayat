"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import { BackToLink } from "@/components/shared/Brand";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
} from "@/components/shared/Brand";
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
import { writeLastOrder } from "@/lib/services/payment-attempts";
import { formatBDT } from "@/lib/catalog";
import {
  allowedPaymentArrangements,
  arrangementSupportsProof,
  paymentArrangementLabel,
  buildPaymentAllocations,
  mockBkashInstructions,
  mockBkashMerchantNumber,
} from "@/lib/payments/labels";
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
        name: line.displayName,
        image: line.product.image,
        unitPrice: line.unitPrice,
        quantity: line.quantity,
        lineTotal: line.lineSubtotal,
        variationName: line.variationId ?? undefined,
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
      writeLastOrder(snapshot);
      window.localStorage.removeItem(CART_STORAGE_KEY);
    }
    router.push("/order-success");
  }

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="checkout" />
        <main>
          <section className="ed-checkout-section">
            <div className="site-shell">
              <div className="cart-skeleton" aria-busy="true" aria-label="Loading checkout">
                <div className="cart-skeleton-line" />
                <div className="cart-skeleton-card">
                  <div className="cart-skeleton-image" />
                  <div className="cart-skeleton-meta">
                    <div className="cart-skeleton-bar w-8" />
                    <div className="cart-skeleton-bar w-6" />
                    <div className="cart-skeleton-bar w-4" />
                  </div>
                </div>
                <div className="cart-skeleton-card">
                  <div className="cart-skeleton-image" />
                  <div className="cart-skeleton-meta">
                    <div className="cart-skeleton-bar w-7" />
                    <div className="cart-skeleton-bar w-5" />
                    <div className="cart-skeleton-bar w-3" />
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

  if (cart.length === 0) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="checkout" />
        <main>
          <section className="ed-checkout-section">
            <div className="site-shell">
              <BackToLink href="/cart" align="left">
                Back to your bag
              </BackToLink>
              <div className="ed-cart-empty" style={{ marginTop: 28 }}>
                <BrandMonogram size={80} withShimmer />
                <h2>Nothing to check out.</h2>
                <p>
                  Your bag is empty. Browse the edit and pick a few pieces
                  you love — we&apos;ll keep them warm for you here.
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

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="checkout" />
      <main>
        {/* Editorial checkout hero */}
        <section className="ed-checkout-hero" aria-labelledby="checkout-heading">
          <div className="ed-checkout-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="ed-checkout-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={88} />
          </div>
          <div className="site-shell ed-checkout-hero-grid">
            <div className="ed-checkout-hero-meta">
              <ChapterMark number="03" label="Confirm with Rushayat" />
              <p>
                Availability, price, and delivery charge are
                revalidated on the server before any payment is
                finalised. Take your time — your bag is warm.
              </p>
              <ol className="ed-checkout-steps" aria-label="Checkout steps">
                <li className="is-active">
                  <span className="ed-checkout-step-num">I</span>
                  <span>Details</span>
                </li>
                <li>
                  <span className="ed-checkout-step-num">II</span>
                  <span>Pay</span>
                </li>
                <li>
                  <span className="ed-checkout-step-num">III</span>
                  <span>Confirm</span>
                </li>
              </ol>
            </div>
            <div className="ed-checkout-hero-title">
              <h1 id="checkout-heading">
                <em>Checkout</em>
              </h1>
              <div className="ed-checkout-hero-meta-row">
                <span>
                  {bargainTooltip} Cart prices are not final — Rushayat
                  revalidates before confirmation.
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="ed-checkout-section">
          <div className="site-shell">
            <BackToLink href="/cart" align="right">
              Back to your bag
            </BackToLink>

            {priceWarnings.length > 0 ? (
              <div
                className="ed-checkout-warn"
                style={{ marginBottom: 18 }}
                role="status"
              >
                <Icon name="warning" size={16} />
                <div>
                  <strong>Heads up — a price changed</strong>
                  <span>
                    Since this item was added to your bag, its price
                    has been updated on the server. The amount below
                    reflects the current price.
                  </span>
                </div>
              </div>
            ) : null}

            <div className="ed-checkout-grid">
              <div className="ed-checkout-stack">
                {/* Items */}
                <section
                  className="ed-checkout-card"
                  aria-labelledby="checkout-items-heading"
                >
                  <header className="ed-checkout-card-head">
                    <span className="ed-checkout-card-num">01</span>
                    <div>
                      <span className="ed-checkout-card-eyebrow">
                        Your selection
                      </span>
                      <h2 id="checkout-items-heading">
                        Pieces in <em>this order</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-checkout-card-lede">
                    A snapshot of what you&apos;re confirming. The
                    server revalidates each piece before payment.
                  </p>
                  <div className="ed-checkout-items">
                    {cart.map((line, idx) => (
                      <article className="ed-checkout-item" key={line.slug}>
                        <span className="ed-checkout-item-num">
                          0{idx + 1}
                        </span>
                        <div className="ed-checkout-item-image">
                          <img
                            src={line.product.image}
                            alt={line.displayName}
                          />
                        </div>
                        <div className="ed-checkout-item-meta">
                          <span className="ed-checkout-item-name">
                            {line.displayName}
                          </span>
                          <span className="ed-checkout-item-cat">
                            {line.product.category}
                          </span>
                          <span className="ed-checkout-item-unit">
                            ৳{formatBDT(line.unitPrice)} each · Qty{" "}
                            {line.quantity}
                          </span>
                        </div>
                        <div className="ed-checkout-item-total">
                          ৳{formatBDT(line.lineSubtotal)}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>

                {/* Address */}
                <section
                  className="ed-checkout-card"
                  aria-labelledby="checkout-address-heading"
                >
                  <header className="ed-checkout-card-head">
                    <span className="ed-checkout-card-num">02</span>
                    <div>
                      <span className="ed-checkout-card-eyebrow">
                        Where to
                      </span>
                      <h2 id="checkout-address-heading">
                        Delivery <em>address</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-checkout-card-lede">
                    The address is snapshotted once you confirm.
                    Available for both guests and registered customers.
                  </p>

                  <label className="ed-checkout-toggle">
                    <input
                      type="checkbox"
                      checked={useSavedAddress}
                      onChange={(event) =>
                        setUseSavedAddress(event.target.checked)
                      }
                    />
                    <span className="ed-checkout-toggle-text">
                      <strong>Use a saved address</strong>
                      <span>
                        Choose from a curated shortlist — guest
                        customers may enter a new address below.
                      </span>
                    </span>
                  </label>

                  {useSavedAddress ? (
                    <div className="ed-checkout-fields">
                      <div
                        className={
                          "ed-checkout-field" +
                          (errors.address ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Choose a saved address
                        </span>
                        <select
                          value={selectedAddressId}
                          onChange={(event) =>
                            setSelectedAddressId(event.target.value)
                          }
                          aria-invalid={Boolean(errors.address)}
                          className="ed-checkout-input"
                        >
                          {mockAddresses.map((address) => (
                            <option key={address.id} value={address.id}>
                              {address.label} — {formatAddressShort(address)}
                            </option>
                          ))}
                        </select>
                        {errors.address ? (
                          <span className="ed-checkout-field-error">
                            {errors.address}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  ) : (
                    <div className="ed-checkout-fields">
                      <div
                        className={
                          "ed-checkout-field" +
                          (errors.recipient ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Recipient name
                        </span>
                        <input
                          className="ed-checkout-input"
                          value={recipientName}
                          onChange={(event) =>
                            setRecipientName(event.target.value)
                          }
                          placeholder="Full name"
                        />
                        {errors.recipient ? (
                          <span className="ed-checkout-field-error">
                            {errors.recipient}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "ed-checkout-field" +
                          (errors.phone ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Phone
                        </span>
                        <input
                          className="ed-checkout-input"
                          value={phone}
                          onChange={(event) => setPhone(event.target.value)}
                          placeholder="01XXXXXXXXX"
                        />
                        {errors.phone ? (
                          <span className="ed-checkout-field-error">
                            {errors.phone}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "ed-checkout-field ed-checkout-field-wide" +
                          (errors.division ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Division
                        </span>
                        <select
                          className="ed-checkout-input"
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
                          <span className="ed-checkout-field-error">
                            {errors.division}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "ed-checkout-field" +
                          (errors.district ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          District / city
                        </span>
                        <input
                          className="ed-checkout-input"
                          value={district}
                          onChange={(event) =>
                            setDistrict(event.target.value)
                          }
                        />
                        {errors.district ? (
                          <span className="ed-checkout-field-error">
                            {errors.district}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "ed-checkout-field" +
                          (errors.area ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Area / thana
                        </span>
                        <input
                          className="ed-checkout-input"
                          value={area}
                          onChange={(event) => setArea(event.target.value)}
                        />
                        {errors.area ? (
                          <span className="ed-checkout-field-error">
                            {errors.area}
                          </span>
                        ) : null}
                      </div>
                      <div
                        className={
                          "ed-checkout-field ed-checkout-field-wide" +
                          (errors.fullAddress ? " invalid" : "")
                        }
                      >
                        <span className="ed-checkout-field-label">
                          Full address
                        </span>
                        <textarea
                          className="ed-checkout-input ed-checkout-input-area"
                          value={fullAddress}
                          onChange={(event) =>
                            setFullAddress(event.target.value)
                          }
                          placeholder="House, road, neighbourhood"
                        />
                        {errors.fullAddress ? (
                          <span className="ed-checkout-field-error">
                            {errors.fullAddress}
                          </span>
                        ) : null}
                      </div>
                      <div className="ed-checkout-field ed-checkout-field-wide">
                        <span className="ed-checkout-field-label">
                          Landmark (optional)
                        </span>
                        <input
                          className="ed-checkout-input"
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

                {/* Payment */}
                <section
                  className="ed-checkout-card"
                  aria-labelledby="checkout-payment-heading"
                >
                  <header className="ed-checkout-card-head">
                    <span className="ed-checkout-card-num">03</span>
                    <div>
                      <span className="ed-checkout-card-eyebrow">
                        How to pay
                      </span>
                      <h2 id="checkout-payment-heading">
                        Payment <em>arrangement</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-checkout-card-lede">
                    {deliveryAreaLabel === "Inside Dhaka"
                      ? "Inside Dhaka supports full bKash or full cash on delivery."
                      : "Outside Dhaka supports full bKash, or delivery charge via bKash and product amount on delivery."}
                  </p>

                  {allowedArrangements.length === 0 ? (
                    <div className="ed-checkout-notice">
                      <Icon name="info" size={16} />
                      <div>
                        <strong>Choose a delivery address first</strong>
                        <span>
                          Payment options depend on your delivery
                          division.
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="ed-checkout-payments">
                      {allowedArrangements.map((arrangement, idx) => (
                        <label
                          key={arrangement}
                          className={
                            "ed-checkout-payment" +
                            (paymentArrangement === arrangement
                              ? " is-selected"
                              : "")
                          }
                        >
                          <span className="ed-checkout-payment-num">
                            0{idx + 1}
                          </span>
                          <input
                            type="radio"
                            name="payment"
                            value={arrangement}
                            checked={paymentArrangement === arrangement}
                            onChange={() =>
                              setPaymentArrangementRaw(arrangement)
                            }
                            className="ed-checkout-payment-radio"
                          />
                          <span className="ed-checkout-payment-text">
                            <strong>
                              {paymentArrangementLabel(arrangement)}
                            </strong>
                            {arrangement === "FULL_BKASH" ? (
                              <span>
                                Pay the full amount by bKash now.
                                Manual verification applies.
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
                                Delivery charge by bKash now; remaining
                                product amount on delivery.
                              </span>
                            ) : null}
                          </span>
                          {paymentArrangement === arrangement ? (
                            <span
                              className="ed-checkout-payment-mark"
                              aria-hidden="true"
                            >
                              <Icon name="check" size={12} />
                            </span>
                          ) : null}
                        </label>
                      ))}
                    </div>
                  )}

                  {errors.payment ? (
                    <span className="ed-checkout-field-error is-block">
                      {errors.payment}
                    </span>
                  ) : null}

                  {paymentArrangement &&
                  arrangementSupportsProof(paymentArrangement) ? (
                    <div className="ed-checkout-bkash">
                      <div className="ed-checkout-bkash-head">
                        <Icon name="info" size={14} />
                        <strong>Manual bKash instructions</strong>
                        <span className="ed-checkout-bkash-tag">
                          Rushayat official
                        </span>
                      </div>
                      <div className="ed-checkout-bkash-merchant">
                        <span className="ed-checkout-bkash-merchant-label">
                          Merchant number
                        </span>
                        <span className="ed-checkout-bkash-merchant-num">
                          {mockBkashMerchantNumber}
                        </span>
                      </div>
                      <ol className="ed-checkout-bkash-steps">
                        {mockBkashInstructions.map((step, idx) => (
                          <li key={step}>
                            <span className="ed-checkout-bkash-step-num">
                              0{idx + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                      <div className="ed-checkout-bkash-warn">
                        <Icon name="warning" size={11} />
                        <span>
                          Do not share your bKash PIN, password, or OTP
                          with anyone — including Rushayat.
                        </span>
                      </div>
                    </div>
                  ) : null}

                  {paymentArrangement === "FULL_COD" ? (
                    <div className="ed-checkout-notice" style={{ marginTop: 16 }}>
                      <Icon name="info" size={16} />
                      <div>
                        <strong>Cash on delivery</strong>
                        <span>
                          CarryBee will collect the full amount when
                          your order is delivered. Keep the agreed
                          amount ready.
                        </span>
                      </div>
                    </div>
                  ) : null}

                  {paymentArrangement === "PARTIAL_BKASH_COD" ? (
                    <div className="ed-checkout-partial">
                      <div className="ed-checkout-partial-col">
                        <span className="ed-checkout-partial-eyebrow">
                          bKash now · delivery
                        </span>
                        <span className="ed-checkout-partial-amount">
                          ৳{formatBDT(totals.deliveryCharge)}
                        </span>
                      </div>
                      <span className="ed-checkout-partial-divider" aria-hidden="true" />
                      <div className="ed-checkout-partial-col">
                        <span className="ed-checkout-partial-eyebrow">
                          COD on delivery · products
                        </span>
                        <span className="ed-checkout-partial-amount">
                          ৳{formatBDT(totals.subtotal)}
                        </span>
                      </div>
                    </div>
                  ) : null}
                </section>

                {/* Bargain */}
                <section
                  className="ed-checkout-card"
                  aria-labelledby="checkout-bargain-heading"
                >
                  <header className="ed-checkout-card-head">
                    <span className="ed-checkout-card-num">04</span>
                    <div>
                      <span className="ed-checkout-card-eyebrow">
                        Optional
                      </span>
                      <h2 id="checkout-bargain-heading">
                        <em>Bargain</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-checkout-card-lede">
                    {bargainActive
                      ? "Bargain is currently enabled. Propose a discount on the product subtotal — delivery charge is not discounted."
                      : "Bargain is not enabled right now. Chat with us anytime to ask questions or confirm availability."}
                  </p>

                  {bargainActive ? (
                    agreedDiscount > 0 ? (
                      <div className="ed-checkout-notice is-success">
                        <Icon name="check" size={16} />
                        <div>
                          <strong>Bargain accepted</strong>
                          <span>
                            Rushayat accepted a ৳
                            {formatBDT(agreedDiscount)} discount on
                            your product subtotal. Applied to your
                            totals.
                          </span>
                        </div>
                      </div>
                    ) : bargainOpen ? (
                      <div className="ed-checkout-bargain">
                        <div>
                          <strong>Propose a discount</strong>
                          <span>
                            Enter the total discount in BDT you&apos;d
                            like to propose on your product subtotal.
                          </span>
                        </div>
                        <div className="ed-checkout-bargain-row">
                          <label className="ed-checkout-bargain-input">
                            <span>Discount in ৳</span>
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
                            />
                          </label>
                          <div className="ed-checkout-bargain-actions">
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
                          <span className="ed-checkout-field-error is-block">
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
                    <div className="ed-checkout-notice">
                      <Icon name="info" size={16} />
                      <div>
                        <strong>Bargain is disabled</strong>
                        <span>
                          Rushayat has not enabled bargain for this
                          period. Chat with us anytime to ask
                          questions or confirm availability.
                        </span>
                      </div>
                    </div>
                  )}
                </section>

                {/* Acknowledgement */}
                <section
                  className="ed-checkout-card"
                  aria-labelledby="checkout-ack-heading"
                >
                  <header className="ed-checkout-card-head">
                    <span className="ed-checkout-card-num">05</span>
                    <div>
                      <span className="ed-checkout-card-eyebrow">
                        Please acknowledge
                      </span>
                      <h2 id="checkout-ack-heading">
                        No-return <em>policy</em>
                      </h2>
                    </div>
                  </header>
                  <p className="ed-checkout-card-lede">
                    Rushayat operates a non-returnable policy. Please
                    read and acknowledge before continuing.
                  </p>

                  <label
                    className={
                      "ed-checkout-ack" +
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
                    <span className="ed-checkout-ack-mark" aria-hidden="true">
                      <Icon name="check" size={12} />
                    </span>
                    <span className="ed-checkout-ack-text">
                      <strong>{NO_RETURN_TEXT}</strong>
                      <span>
                        Once confirmed, your order cannot be returned.
                        Please confirm availability, price, and address
                        before paying.
                      </span>
                    </span>
                  </label>
                  {errors.acknowledge ? (
                    <span className="ed-checkout-field-error is-block">
                      {errors.acknowledge}
                    </span>
                  ) : null}
                </section>
              </div>

              <aside
                className="ed-checkout-summary"
                aria-labelledby="checkout-summary-heading"
              >
                <header className="ed-checkout-summary-head">
                  <span className="eyebrow">Summary</span>
                  <h2 id="checkout-summary-heading">
                    Order <em>summary</em>
                  </h2>
                  <p className="ed-checkout-summary-lede">
                    Final price is revalidated on the server at the
                    moment of confirmation.
                  </p>
                </header>

                <ul className="ed-checkout-summary-list">
                  {summaryLines.map((line) => (
                    <li
                      key={line.label}
                      className={
                        (line.subtle ? "subtle " : "") +
                        (line.label === "Total payable" ? "total" : "")
                      }
                    >
                      <span>{line.label}</span>
                      <strong>{line.value}</strong>
                    </li>
                  ))}
                </ul>

                <p className="ed-checkout-summary-note">
                  Delivery charge: ৳{formatBDT(totals.deliveryCharge)} (
                  {totals.deliveryArea}). Final charge depends on your
                  exact area and is set by Rushayat.
                </p>

                <div className="ed-checkout-summary-actions">
                  <button
                    type="button"
                    className="ed-checkout-confirm"
                    onClick={confirmOrder}
                  >
                    <span
                      className="ed-checkout-confirm-rule"
                      aria-hidden="true"
                    />
                    <span className="ed-checkout-confirm-text">
                      Confirm order <Icon name="check" size={14} />
                    </span>
                    <span
                      className="ed-checkout-confirm-rule"
                      aria-hidden="true"
                    />
                  </button>
                  <Link href="/cart" className="btn btn-ghost btn-block">
                    <Icon
                      name="arrow"
                      size={12}
                      className="icon-flip-y"
                    />{" "}
                    Back to bag
                  </Link>
                </div>

                {paymentAttempted && Object.keys(errors).length > 0 ? (
                  <div
                    className="ed-checkout-notice is-warning"
                    style={{ marginTop: 14 }}
                    role="alert"
                  >
                    <Icon name="warning" size={14} />
                    <div>
                      <strong>
                        Some details still need your attention
                      </strong>
                      <span>
                        Please review the highlighted fields above
                        and try again.
                      </span>
                    </div>
                  </div>
                ) : null}

                <BrandSignature text="A few details, then we're set" />
              </aside>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
