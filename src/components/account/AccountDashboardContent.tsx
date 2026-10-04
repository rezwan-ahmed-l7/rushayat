"use client";

import Link from "next/link";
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
import StatusBadge from "@/components/shared/StatusBadge";
import { formatBDT } from "@/lib/catalog";
import { mockOrders } from "@/lib/mock/orders";
import { useCartCount } from "@/hooks/useCartCount";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { mockAddresses } from "@/lib/mock/addresses";

export default function AccountDashboardContent() {
  const hydrated = useHasMounted();
  const cart = useCartCount();
  const wishlist = useWishlist();
  const orders = mockOrders;
  const inFlight = orders.find(
    (order) =>
      order.orderStatus !== "DELIVERED" &&
      order.orderStatus !== "CANCELLED",
  );
  const addresses = mockAddresses;
  const defaultAddress = addresses.find((a) => a.isDefault);
  const totalOrders = orders.length;
  const deliveredOrders = orders.filter(
    (order) => order.orderStatus === "DELIVERED",
  ).length;

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <section className="ed-account-section">
            <div className="site-shell">
              <div className="cart-skeleton" aria-busy="true" aria-label="Loading account">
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
            <div className="ed-account-stats" aria-label="Account summary">
              <article className="ed-account-stat">
                <span className="ed-account-stat-label">Total orders</span>
                <span className="ed-account-stat-value">{totalOrders}</span>
              </article>
              <article className="ed-account-stat">
                <span className="ed-account-stat-label">Delivered</span>
                <span className="ed-account-stat-value">{deliveredOrders}</span>
              </article>
              <article className="ed-account-stat">
                <span className="ed-account-stat-label">In progress</span>
                <span className="ed-account-stat-value">
                  {inFlight ? 1 : 0}
                </span>
              </article>
              <article className="ed-account-stat">
                <span className="ed-account-stat-label">Saved pieces</span>
                <span className="ed-account-stat-value">
                  {wishlist.items.length}
                </span>
              </article>
            </div>

            <div className="ed-account-grid">
              <article className="ed-account-card">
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
                </header>
                {inFlight ? (
                  <>
                    <p className="ed-account-card-meta">
                      <strong>{inFlight.orderNumber}</strong> · ৳
                      {formatBDT(inFlight.finalAmount)} · placed{" "}
                      {new Date(inFlight.createdAt).toLocaleDateString()}
                    </p>
                    <div className="ed-account-card-status" aria-label="Order status">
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
                    <div className="ed-account-card-links">
                      <Link href={`/account/orders/${inFlight.orderNumber}`}>
                        View order <Icon name="arrow" size={11} />
                      </Link>
                      <Link href="/chat">Open chat</Link>
                    </div>
                  </>
                ) : (
                  <p className="ed-account-card-empty">
                    No active order. When you place an order, it will
                    appear here for easy tracking.
                  </p>
                )}
              </article>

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
                </header>
                {defaultAddress ? (
                  <p className="ed-account-card-block">
                    <strong>{defaultAddress.label}</strong>
                    <br />
                    {defaultAddress.area}, {defaultAddress.district},{" "}
                    {defaultAddress.division}
                  </p>
                ) : (
                  <p className="ed-account-card-empty">
                    No saved address yet.
                  </p>
                )}
                <div className="ed-account-card-links">
                  <Link href="/account/addresses">
                    Manage addresses <Icon name="arrow" size={11} />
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
                  {cart > 0
                    ? `You have ${cart} item${cart === 1 ? "" : "s"} in your bag.`
                    : "Your bag is empty."}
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
                </header>
                <p className="ed-account-card-block">
                  {wishlist.items.length > 0
                    ? `${wishlist.items.length} saved piece${
                        wishlist.items.length === 1 ? "" : "s"
                      }.`
                    : "Save pieces for later. They stay private to you."}
                </p>
                <div className="ed-account-card-links">
                  <Link href="/account/wishlist">
                    Open wishlist <Icon name="arrow" size={11} />
                  </Link>
                </div>
              </article>
            </div>

            <div className="ed-account-notice">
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
              <Link href="/chat" className="btn btn-secondary">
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