"use client";

import Link from "next/link";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import Icon from "@/components/shared/Icon";
import StatusBadge from "@/components/shared/StatusBadge";
import { LoadingState } from "@/components/shared/States";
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
          <LoadingState label="Loading account…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section className="page-section">
          <div className="site-shell">
            <section className="account-hero">
              <p className="eyebrow">Your account</p>
              <h1>
                Welcome <span className="text-italic">back</span>
              </h1>
              <p>
                Manage your orders, addresses and wishlist. Your account is
                optional — guest checkout is always available.
              </p>
            </section>

            <div
              className="account-stats-grid"
              aria-label="Account summary"
            >
              <div className="account-stat">
                <div className="label">Total orders</div>
                <div className="value">{totalOrders}</div>
              </div>
              <div className="account-stat">
                <div className="label">Delivered</div>
                <div className="value">{deliveredOrders}</div>
              </div>
              <div className="account-stat">
                <div className="label">In progress</div>
                <div className="value">{inFlight ? 1 : 0}</div>
              </div>
              <div className="account-stat">
                <div className="label">Saved pieces</div>
                <div className="value">{wishlist.items.length}</div>
              </div>
            </div>

            <div className="account-grid">
              <div className="account-card">
                <h2>Active order</h2>
                {inFlight ? (
                  <>
                    <p>
                      <strong>{inFlight.orderNumber}</strong> · ৳
                      {formatBDT(inFlight.finalAmount)} · placed{" "}
                      {new Date(inFlight.createdAt).toLocaleDateString()}
                    </p>
                    <div
                      className="order-status-row"
                      style={{ marginTop: 4, marginBottom: 0 }}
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
                    <div className="quick-links">
                      <Link
                        href={`/account/orders/${inFlight.orderNumber}`}
                      >
                        View order
                      </Link>
                      <Link href="/chat">Open chat</Link>
                    </div>
                  </>
                ) : (
                  <p>
                    No active order. When you place an order, it will
                    appear here for easy tracking.
                  </p>
                )}
              </div>
              <div className="account-card">
                <h2>Default address</h2>
                {defaultAddress ? (
                  <p>
                    {defaultAddress.label} · {defaultAddress.area},{" "}
                    {defaultAddress.district}, {defaultAddress.division}
                  </p>
                ) : (
                  <p>No saved address yet.</p>
                )}
                <div className="quick-links">
                  <Link href="/account/addresses">Manage addresses</Link>
                </div>
              </div>
              <div className="account-card">
                <h2>My bag</h2>
                <p>
                  {cart > 0
                    ? `You have ${cart} item${cart === 1 ? "" : "s"} in your bag.`
                    : "Your bag is empty."}
                </p>
                <div className="quick-links">
                  <Link href="/cart">Open bag</Link>
                  <Link href="/shop">Continue shopping</Link>
                </div>
              </div>
              <div className="account-card">
                <h2>Wishlist</h2>
                <p>
                  {wishlist.items.length > 0
                    ? `${wishlist.items.length} saved piece${
                        wishlist.items.length === 1 ? "" : "s"
                      }.`
                    : "Save pieces for later. They stay private to you."}
                </p>
                <div className="quick-links">
                  <Link href="/account/wishlist">Open wishlist</Link>
                </div>
              </div>
            </div>

            <div className="notice" style={{ maxWidth: 720, marginTop: 18 }}>
              <Icon name="shield" size={14} />
              <div>
                <strong>About your account</strong>
                <span>
                  Rushayat does not collect your password or PIN over the
                  phone or chat. Account deletion does not delete order or
                  payment records Rushayat needs for business, accounting,
                  and dispute handling.
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 28,
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <Link href="/account/orders" className="btn btn-primary">
                <Icon name="package" size={13} /> Order history
              </Link>
              <Link href="/chat" className="btn btn-secondary">
                <Icon name="chat" size={13} /> Chat with us
              </Link>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}