"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
import {
  mockBargainSettings,
  isBargainActive,
  getBargainTooltip,
} from "@/lib/mock/bargain";
import { useHasMounted } from "@/hooks/useHasMounted";

export default function CartPageContent() {
  const hydrated = useHasMounted();
  const [cart, setCart] = useState<CartLine[]>(() =>
    typeof window === "undefined" ? [] : readCart(),
  );

  useEffect(() => {
    if (!hydrated) return;
    const sync = () => setCart(readCart());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("rushayat-cart-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("rushayat-cart-updated", sync);
    };
  }, [hydrated]);

  const resolvedLines: ResolvedCartLine[] = useMemo(
    () => resolveCart(cart),
    [cart],
  );
  const subtotal = useMemo(
    () => cartSubtotal(resolvedLines),
    [resolvedLines],
  );

  const update = (slug: string, quantity: number) => {
    const next =
      quantity <= 0
        ? cart.filter((line) => line.slug !== slug)
        : cart.map((line) =>
            line.slug === slug ? { ...line, quantity } : line,
          );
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
      <div className="page-shell">
        <StorefrontHeader activeNav="cart" />
        <main>
          <section className="cart-section">
            <div className="site-shell">
              <div className="cart-loading">Loading your bag…</div>
            </div>
          </section>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="cart" />
      <main>
        <section className="cart-page">
          <div className="site-shell">
            <section className="cart-hero">
              <p className="eyebrow">Your selection</p>
              <h1>
                Your <span className="text-italic">bag</span>
              </h1>
              <p className="lede" style={{ maxWidth: 540 }}>
                Pieces you&apos;ve set aside. Chat with us to confirm
                availability, address and final pricing before you pay.
              </p>
            </section>

            {!resolvedLines.length ? (
              <EmptyState
                icon="bag"
                title="Your bag is empty"
                description="Discover pieces you love, then chat with us before you pay."
                action={
                  <Link className="btn btn-primary" href="/shop">
                    Continue Shopping
                    <Icon name="arrow" size={12} />
                  </Link>
                }
              />
            ) : (
              <section className="cart-section">
                <p
                  className="lede"
                  style={{ fontSize: 13, marginBottom: 16 }}
                  aria-live="polite"
                >
                  {bargainTooltip} Cart prices are not final — Rushayat
                  revalidates availability and price in chat before
                  confirmation.
                </p>

                <div className="cart-grid">
                  <div className="cart-list">
                    {resolvedLines.map((line) => (
                      <article className="cart-line" key={line.slug}>
                        <Link
                          href={`/product/${line.product.slug}`}
                          aria-label={`View ${line.product.name}`}
                        >
                          <img
                            src={line.product.image}
                            alt={line.product.name}
                          />
                        </Link>
                        <div className="cart-line-meta">
                          <h2>
                              <Link
                                href={`/product/${line.product.slug}`}
                              >
                                {line.product.name}
                              </Link>
                            </h2>
                          <span className="meta">
                            ৳{formatBDT(line.product.price)} each
                          </span>
                          <div className="controls">
                            <div className="pdp-qty">
                              <button
                                type="button"
                                onClick={() =>
                                  update(line.slug, line.quantity - 1)
                                }
                                aria-label={`Decrease ${line.product.name}`}
                              >
                                −
                              </button>
                              <span className="qty" aria-live="polite">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  update(line.slug, line.quantity + 1)
                                }
                                aria-label={`Increase ${line.product.name}`}
                              >
                                +
                              </button>
                            </div>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => remove(line.slug)}
                              aria-label={`Remove ${line.product.name} from bag`}
                            >
                              <Icon name="x" size={11} /> Remove
                            </button>
                          </div>
                        </div>
                        <div className="cart-line-aside">
                          <div className="price">
                            ৳{formatBDT(line.lineSubtotal)}
                          </div>
                          <div className="line-meta">
                            {line.quantity} × ৳
                            {formatBDT(line.product.price)}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                  <aside
                    className="cart-summary"
                    aria-labelledby="cart-summary-heading"
                  >
                    <h2 id="cart-summary-heading">Order summary</h2>
                    <div className="row">
                      <span>Product subtotal</span>
                      <strong>৳{formatBDT(subtotal)}</strong>
                    </div>
                    <div className="row subtle">
                      <span>Delivery</span>
                      <span>Calculated at checkout</span>
                    </div>
                    <div className="row total">
                      <span>Estimated total</span>
                      <strong>৳{formatBDT(subtotal)}</strong>
                    </div>
                    <p className="small-note">
                      Delivery charge and final price are calculated once
                      you have picked a delivery address. Rushayat
                      revalidates availability before final confirmation.
                    </p>
                    {bargainActive ? (
                      <div className="cart-bargain-note">
                        <Icon name="info" size={14} />
                        <div>
                          <strong>Bargain is enabled</strong>
                          <span>
                            Propose a discount in chat — it applies to your
                            product subtotal only.
                          </span>
                        </div>
                      </div>
                    ) : null}
                    <div className="actions">
                      <Link
                        href="/chat"
                        className="btn btn-primary btn-block btn-lg"
                      >
                        <Icon name="chat" size={13} /> Continue to Chat
                      </Link>
                      <Link
                        href="/checkout"
                        className="btn btn-secondary btn-block"
                      >
                        Continue directly to Checkout
                        <Icon name="arrow" size={12} />
                      </Link>
                    </div>
                  </aside>
                </div>
              </section>
            )}
          </div>
        </section>
      </main>

      {resolvedLines.length ? (
        <div className="cart-mobile-bar is-visible">
          <div className="total">
            <div className="label">Subtotal</div>
            <div className="amount">৳{formatBDT(subtotal)}</div>
          </div>
          <Link href="/chat" className="btn btn-primary">
            <Icon name="chat" size={12} /> Chat &amp; pay
          </Link>
        </div>
      ) : null}
      <StorefrontFooter />
    </div>
  );
}