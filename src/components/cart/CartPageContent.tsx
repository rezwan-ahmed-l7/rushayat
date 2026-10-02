"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import { EmptyState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import { formatBDT } from "@/lib/catalog";
import {
  cartSubtotal,
  readCart,
  resolveCart,
  writeCart,
  type CartLine,
  type ResolvedCartLine,
} from "@/lib/cart";
import { mockBargainSettings, isBargainActive, getBargainTooltip } from "@/lib/mock/bargain";
import { useHasMounted } from "@/hooks/useHasMounted";

export default function CartPageContent() {
  const [cart, setCart] = useState<CartLine[]>(() => (typeof window === "undefined" ? [] : readCart()));
  const hydrated = useHasMounted();

  const resolvedLines: ResolvedCartLine[] = useMemo(() => resolveCart(cart), [cart]);
  const subtotal = useMemo(() => cartSubtotal(resolvedLines), [resolvedLines]);

  const update = (slug: string, quantity: number) => {
    const next = quantity <= 0
      ? cart.filter((line) => line.slug !== slug)
      : cart.map((line) => (line.slug === slug ? { ...line, quantity } : line));
    setCart(next);
    writeCart(next);
  };

  const remove = (slug: string) => {
    const next = cart.filter((line) => line.slug !== slug);
    setCart(next);
    writeCart(next);
  };

  const bargainActive = isBargainActive(mockBargainSettings);
  const bargainTooltip = getBargainTooltip(mockBargainSettings);

  if (!hydrated) {
    return (
      <>
        <StorefrontHeader activeNav="cart" />
        <main>
          <section className="cart-section">
            <div className="site-shell">
              <div className="cart-loading">Loading your bag…</div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  return (
    <div className="cart-page-shell">
      <StorefrontHeader activeNav="cart" />
      <main className="cart-page-main">
        <section className="cart-section">
          <div className="site-shell">
            <div className="section-heading">
              <p className="eyebrow">Your selection</p>
              <h1>Your Bag</h1>
            </div>
            {!resolvedLines.length ? (
              <EmptyState
                icon="bag"
                title="Your bag is empty"
                description="Discover pieces you love, then chat with us before you pay."
                action={
                  <Link className="button button-primary" href="/shop">
                    Continue Shopping
                  </Link>
                }
              />
            ) : (
              <>
                <p
                  style={{
                    fontSize: 11,
                    color: "var(--brown-soft)",
                    margin: "0 0 16px",
                    lineHeight: 1.6,
                  }}
                  aria-live="polite"
                >
                  {bargainTooltip} Cart prices are not final — Rushayat
                  revalidates availability and price in chat before confirmation.
                </p>
                <div className="cart-grid">
                  <div className="cart-lines">
                    {resolvedLines.map((line) => (
                      <article className="cart-line" key={line.slug}>
                        <Link href={`/product/${line.product.slug}`} aria-label={`View ${line.product.name}`}>
                          <img src={line.product.image} alt={line.product.name} />
                        </Link>
                        <div className="cart-line-copy">
                          <Link href={`/product/${line.product.slug}`}>
                            <h2>{line.product.name}</h2>
                          </Link>
                          <span>৳{formatBDT(line.product.price)} each</span>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 12,
                              marginTop: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <div className="quantity-control" style={{ margin: 0 }}>
                              <button
                                type="button"
                                onClick={() => update(line.slug, line.quantity - 1)}
                                aria-label={`Decrease ${line.product.name}`}
                              >
                                −
                              </button>
                              <span aria-live="polite">{line.quantity}</span>
                              <button
                                type="button"
                                onClick={() => update(line.slug, line.quantity + 1)}
                                aria-label={`Increase ${line.product.name}`}
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              className="text-link"
                              onClick={() => remove(line.slug)}
                              style={{ fontSize: 10 }}
                              aria-label={`Remove ${line.product.name} from bag`}
                            >
                              <Icon name="x" size={12} /> Remove
                            </button>
                          </div>
                        </div>
                        <strong>৳{formatBDT(line.lineSubtotal)}</strong>
                      </article>
                    ))}
                  </div>
                  <aside className="cart-summary" aria-labelledby="cart-summary-heading">
                    <p id="cart-summary-heading">Order summary</p>
                    <div>
                      <span>Product subtotal</span>
                      <strong>৳{formatBDT(subtotal)}</strong>
                    </div>
                    <small>
                      Delivery charge is calculated once you have picked a delivery
                      address. Final price, availability and delivery charge are
                      revalidated by Rushayat before final confirmation.
                    </small>
                    {bargainActive ? (
                      <div className="notice-panel" style={{ marginTop: 12 }}>
                        <strong>Bargain is enabled</strong>
                        <span>
                          Discuss and propose a discount in chat — it applies only
                          to your product subtotal, not the delivery charge.
                        </span>
                      </div>
                    ) : null}
                    <Link
                      href="/chat"
                      className="button button-primary"
                      style={{ marginTop: 14 }}
                    >
                      <Icon name="chat" size={14} /> Continue to Chat
                    </Link>
                    <Link
                      href="/checkout"
                      className="text-link"
                      style={{ marginTop: 10, display: "inline-flex" }}
                    >
                      Continue directly to Checkout →
                    </Link>
                  </aside>
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <div className="cart-mobile-actions" aria-hidden={resolvedLines.length === 0}>
        <Link href="/chat" className="button button-primary">
          <Icon name="chat" size={14} /> Continue to Chat
        </Link>
      </div>
      <StorefrontFooter />
    </div>
  );
}