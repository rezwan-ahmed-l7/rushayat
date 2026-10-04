"use client";

import Link from "next/link";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import {
  BrandButterfly,
  BrandFlower,
  BrandLogo,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import StatusBadge from "@/components/shared/StatusBadge";
import { formatBDT } from "@/lib/catalog";
import { listOrdersForCustomer } from "@/lib/services/orders";
import { useCartCount } from "@/hooks/useCartCount";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { mockAddresses } from "@/lib/mock/addresses";
import { safeFormatDate } from "@/lib/safe";

function formatJoinedMonth(): string {
  return safeFormatDate(new Date(), undefined, {
    month: "long",
    year: "numeric",
  });
}

function formatShortDate(iso: string): string {
  return safeFormatDate(iso, undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AccountDashboardContent() {
  const hydrated = useHasMounted();
  const cart = useCartCount();
  const wishlist = useWishlist();
  const orders = listOrdersForCustomer();
  const inFlight = orders.find(
    (order) =>
      order.orderStatus !== "DELIVERED" &&
      order.orderStatus !== "CANCELLED",
  );
  const lastDelivered = orders.find(
    (order) => order.orderStatus === "DELIVERED",
  );
  const addresses = mockAddresses;
  const defaultAddress = addresses.find((a) => a.isDefault);
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "DELIVERED",
  ).length;
  const inProgress = orders.filter(
    (order) =>
      order.orderStatus !== "DELIVERED" &&
      order.orderStatus !== "CANCELLED",
  ).length;
  const totalSpent = orders.reduce((sum, order) => sum + order.finalAmount, 0);

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <section className="ed-account-section">
            <div className="site-shell">
              <div
                className="cart-skeleton"
                aria-busy="true"
                aria-label="Loading account"
              >
                <div className="cart-skeleton-line" />
                <div className="cart-skeleton-card">
                  <div className="cart-skeleton-image" />
                  <div className="cart-skeleton-meta">
                    <div className="cart-skeleton-bar w-8" />
                    <div className="cart-skeleton-bar w-6" />
                    <div className="cart-skeleton-bar w-4" />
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

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        {/* Editorial account hero */}
        <section className="ed-account-hero" aria-labelledby="account-heading">
          <div className="ed-account-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="ed-account-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={88} />
          </div>
          <div className="site-shell ed-account-hero-grid">
            <div className="ed-account-hero-meta">
              <ChapterMark number="01" label="Your account" />
              <p>
                Manage your orders, addresses and wishlist. Your account
                is optional — guest checkout is always available.
              </p>
              <ul className="ed-account-hero-rail" aria-label="Quick links">
                <li>
                  <a href="#account-overview">Overview</a>
                </li>
                <li>
                  <a href="#account-active-order">Active order</a>
                </li>
                <li>
                  <a href="#account-saved">Saved & addresses</a>
                </li>
                <li>
                  <a href="#account-privacy">Privacy</a>
                </li>
              </ul>
            </div>
            <div className="ed-account-hero-title">
              <span className="ed-account-hero-stamp" aria-hidden="true">
                <BrandMonogram size={72} withShimmer />
              </span>
              <h1 id="account-heading">
                Welcome <em>back.</em>
              </h1>
              <p className="ed-account-hero-meta-row">
                A small corner of the boutique — your orders, addresses
                and saved pieces in one warm place.
              </p>
            </div>
          </div>
        </section>

        <section className="ed-account-section">
          <div className="site-shell">
            {/* Profile / identity card */}
            <article className="ed-account-profile" id="account-overview">
              <div className="ed-account-profile-avatar" aria-hidden="true">
                <BrandLogo size={56} variant="soft" withRing />
              </div>
              <div className="ed-account-profile-body">
                <span className="ed-account-profile-eyebrow">
                  Signed in
                </span>
                <h2>
                  Sample <em>Customer</em>
                </h2>
                <ul className="ed-account-profile-meta">
                  <li>
                    <Icon name="user" size={11} aria-hidden />
                    <span>+880 1700 000 000</span>
                  </li>
                  <li>
                    <Icon name="info" size={11} aria-hidden />
                    <span>Member since {formatJoinedMonth()}</span>
                  </li>
                  <li>
                    <Icon name="shield" size={11} aria-hidden />
                    <span>Guest checkout also enabled</span>
                  </li>
                </ul>
              </div>
              <div className="ed-account-profile-cta">
                <Link
                  href="/chat"
                  className="btn btn-secondary"
                >
                  <Icon name="chat" size={12} /> Talk to us
                </Link>
              </div>
            </article>

            {/* Stats row */}
            <ol className="ed-account-stats" aria-label="Account summary">
              <li className="ed-account-stat">
                <span className="ed-account-stat-icon" aria-hidden="true">
                  <Icon name="package" size={14} />
                </span>
                <span className="ed-account-stat-label">Total orders</span>
                <span className="ed-account-stat-value">
                  {String(totalOrders).padStart(2, "0")}
                </span>
                <span className="ed-account-stat-foot">
                  all-time
                </span>
              </li>
              <li className="ed-account-stat">
                <span className="ed-account-stat-icon" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                <span className="ed-account-stat-label">Delivered</span>
                <span className="ed-account-stat-value">
                  {String(deliveredOrders).padStart(2, "0")}
                </span>
                <span className="ed-account-stat-foot">
                  pieces at home
                </span>
              </li>
              <li className="ed-account-stat is-emphasis">
                <span className="ed-account-stat-icon" aria-hidden="true">
                  <Icon name="truck" size={14} />
                </span>
                <span className="ed-account-stat-label">In progress</span>
                <span className="ed-account-stat-value">
                  {String(inProgress).padStart(2, "0")}
                </span>
                <span className="ed-account-stat-foot">
                  on the way
                </span>
              </li>
              <li className="ed-account-stat">
                <span className="ed-account-stat-icon" aria-hidden="true">
                  <Icon name="heart" size={14} />
                </span>
                <span className="ed-account-stat-label">Saved pieces</span>
                <span className="ed-account-stat-value">
                  {String(wishlist.items.length).padStart(2, "0")}
                </span>
                <span className="ed-account-stat-foot">
                  private list
                </span>
              </li>
              <li className="ed-account-stat">
                <span className="ed-account-stat-icon" aria-hidden="true">
                  <Icon name="bag" size={14} />
                </span>
                <span className="ed-account-stat-label">Spent with us</span>
                <span className="ed-account-stat-value is-tabular">
                  ৳{formatBDT(totalSpent)}
                </span>
                <span className="ed-account-stat-foot">
                  all-time
                </span>
              </li>
            </ol>

            {/* Active order */}
            <article
              className="ed-account-card ed-account-card-active"
              id="account-active-order"
            >
              <header className="ed-account-card-head">
                <span className="ed-account-card-num">01</span>
                <div>
                  <span className="ed-account-card-eyebrow">
                    What&apos;s moving
                  </span>
                  <h2>
                    Active <em>order</em>
                  </h2>
                </div>
                {inFlight ? (
                  <Link
                    className="ed-account-card-pill"
                    href={`/account/orders/${inFlight.orderNumber}`}
                  >
                    Open order <Icon name="arrow" size={11} />
                  </Link>
                ) : null}
              </header>
              {inFlight ? (
                <>
                  <div
                    className="ed-account-card-row"
                    aria-label="Order snapshot"
                  >
                    <div className="ed-account-card-meta">
                      <strong>{inFlight.orderNumber}</strong>
                      <span>
                        Placed {formatShortDate(inFlight.createdAt)} ·{" "}
                        {inFlight.items.length} item
                        {inFlight.items.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <span className="ed-account-card-amount">
                      ৳{formatBDT(inFlight.finalAmount)}
                    </span>
                  </div>
                  <div
                    className="ed-account-card-status"
                    aria-label="Order status"
                  >
                    <StatusBadge
                      kind="order"
                      status={inFlight.orderStatus}
                    />
                    {inFlight.shipment ? (
                      <StatusBadge
                        kind="shipment"
                        status={inFlight.shipment.status}
                      />
                    ) : null}
                    {inFlight.paymentRecords[0] ? (
                      <StatusBadge
                        kind="payment"
                        status={inFlight.paymentRecords[0].status}
                      />
                    ) : null}
                  </div>
                  <ol className="ed-account-card-timeline" aria-label="Quick progress">
                    {(
                      [
                        {
                          id: "PROCESSING",
                          label: "Processing",
                        },
                        {
                          id: "PACKED",
                          label: "Packed",
                        },
                        {
                          id: "SHIPPED",
                          label: "Shipped",
                        },
                        {
                          id: "DELIVERED",
                          label: "Delivered",
                        },
                      ] as const
                    ).map((step, idx) => {
                      const orderStepIdx = [
                        "PAYMENT_PENDING",
                        "PROCESSING",
                        "PACKED",
                        "SHIPPED",
                        "OUT_FOR_DELIVERY",
                        "DELIVERED",
                      ].indexOf(inFlight.orderStatus);
                      const targetIdx = [
                        "PROCESSING",
                        "PACKED",
                        "SHIPPED",
                        "DELIVERED",
                      ].indexOf(step.id);
                      const isComplete = orderStepIdx >= targetIdx;
                      return (
                        <li
                          key={step.id}
                          className={
                            "ed-account-card-timeline-step" +
                            (isComplete ? " is-complete" : "")
                          }
                        >
                          <span
                            className="ed-account-card-timeline-marker"
                            aria-hidden="true"
                          />
                          <span className="ed-account-card-timeline-num">
                            0{idx + 1}
                          </span>
                          <span className="ed-account-card-timeline-label">
                            {step.label}
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="ed-account-card-links">
                    <Link href={`/account/orders/${inFlight.orderNumber}`}>
                      View full order <Icon name="arrow" size={11} />
                    </Link>
                    <Link href="/chat">Open chat</Link>
                    {lastDelivered ? (
                      <Link href="/shop">Shop again</Link>
                    ) : (
                      <Link href="/shop">Continue shopping</Link>
                    )}
                  </div>
                </>
              ) : (
                <p className="ed-account-card-empty">
                  No active order right now. When you place an order, it
                  will appear here for easy tracking.
                </p>
              )}
            </article>

            {/* Saved & addresses grid */}
            <div
              className="ed-account-grid"
              id="account-saved"
              role="group"
              aria-label="Saved and addresses"
            >
              <article className="ed-account-card">
                <header className="ed-account-card-head">
                  <span className="ed-account-card-num">02</span>
                  <div>
                    <span className="ed-account-card-eyebrow">
                      Where to
                    </span>
                    <h2>
                      Default <em>address</em>
                    </h2>
                  </div>
                  <Link
                    className="ed-account-card-pill"
                    href="/account/addresses"
                  >
                    Manage <Icon name="arrow" size={11} />
                  </Link>
                </header>
                {defaultAddress ? (
                  <address className="ed-account-card-block">
                    <strong>{defaultAddress.label}</strong>
                    <span>
                      {defaultAddress.recipientName} ·{" "}
                      {defaultAddress.phone}
                    </span>
                    <span>
                      {defaultAddress.fullAddress},{" "}
                      {defaultAddress.area}, {defaultAddress.district},{" "}
                      {defaultAddress.division}
                    </span>
                    {defaultAddress.landmark ? (
                      <span className="ed-account-card-landmark">
                        <Icon name="location" size={10} />{" "}
                        {defaultAddress.landmark}
                      </span>
                    ) : null}
                  </address>
                ) : (
                  <p className="ed-account-card-empty">
                    No saved address yet. Add one to speed up checkout.
                  </p>
                )}
                <div className="ed-account-card-links">
                  <Link href="/account/addresses">
                    All addresses ({addresses.length}){" "}
                    <Icon name="arrow" size={11} />
                  </Link>
                </div>
              </article>

              <article className="ed-account-card">
                <header className="ed-account-card-head">
                  <span className="ed-account-card-num">03</span>
                  <div>
                    <span className="ed-account-card-eyebrow">
                      Carry with you
                    </span>
                    <h2>
                      My <em>bag</em>
                    </h2>
                  </div>
                </header>
                <p className="ed-account-card-block">
                  <strong>
                    {cart > 0
                      ? `${cart} item${cart === 1 ? "" : "s"} ready`
                      : "Bag is empty"}
                  </strong>
                  <span>
                    {cart > 0
                      ? "Continue to chat to confirm availability and finalise the order."
                      : "Add pieces from the shop to start a context."}
                  </span>
                </p>
                <div className="ed-account-card-links">
                  <Link href="/cart">
                    Open bag <Icon name="arrow" size={11} />
                  </Link>
                  <Link href="/shop">Continue shopping</Link>
                </div>
              </article>

              <article className="ed-account-card">
                <header className="ed-account-card-head">
                  <span className="ed-account-card-num">04</span>
                  <div>
                    <span className="ed-account-card-eyebrow">
                      Saved for later
                    </span>
                    <h2>
                      <em>Wishlist</em>
                    </h2>
                  </div>
                  <Link
                    className="ed-account-card-pill"
                    href="/account/wishlist"
                  >
                    Open <Icon name="arrow" size={11} />
                  </Link>
                </header>
                <p className="ed-account-card-block">
                  <strong>
                    {wishlist.items.length > 0
                      ? `${wishlist.items.length} saved piece${
                          wishlist.items.length === 1 ? "" : "s"
                        }`
                      : "Nothing saved yet"}
                  </strong>
                  <span>
                    Your wishlist is private. Tap the heart on any
                    product card to save it.
                  </span>
                </p>
                <div className="ed-account-card-links">
                  <Link href="/account/wishlist">
                    View wishlist <Icon name="arrow" size={11} />
                  </Link>
                  <Link href="/shop">Browse the edit</Link>
                </div>
              </article>
            </div>

            {/* Privacy / data notice */}
            <div className="ed-account-notice" id="account-privacy">
              <Icon name="shield" size={16} />
              <div>
                <strong>About your account</strong>
                <span>
                  Rushayat does not collect your password or PIN over the
                  phone or chat. Account deletion does not delete order
                  or payment records Rushayat needs for business,
                  accounting, and dispute handling.
                </span>
              </div>
            </div>

            <div className="ed-account-actions">
              <Link href="/account/orders" className="btn btn-primary">
                <Icon name="package" size={13} /> Order history
              </Link>
              <Link href="/account/addresses" className="btn btn-secondary">
                <Icon name="location" size={13} /> Manage addresses
              </Link>
              <Link href="/chat" className="btn btn-ghost">
                <Icon name="chat" size={13} /> Chat with us
              </Link>
            </div>

            <BrandSignature text="A small corner of the boutique" />
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
