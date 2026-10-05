"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import Icon from "@/components/shared/Icon";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  ChapterMark,
} from "@/components/shared/Brand";
import { BackToLink } from "@/components/shared/Brand";
import { formatBDT, type Product } from "@/lib/catalog";
import type { CartView } from "@/lib/cart/types";
import { resolveCartAgainstCatalog } from "@/lib/cart/storefront";
import { STORAGE_KEYS } from "@/lib/store/keys";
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
import { setCartQuantityAction } from "@/lib/cart/actions";

function lineSlugParts(slug: string) { const i = slug.indexOf("::"); return i === -1 ? { productSlug: slug, variationId: null } : { productSlug: slug.slice(0, i), variationId: slug.slice(i + 2) }; }

export default function CartPageContent({ initialCart = null, initialProducts = [] }: { initialCart?: CartView | null; initialProducts?: Product[] }) {
  const hydrated = useHasMounted();
  const [cart, setCart] = useState<CartLine[]>(() => {
    if (initialCart) return initialCart.items.map((item) => ({
      slug: item.product.slug + (item.variation_id ? `::${item.variation_id}` : ""),
      quantity: item.quantity,
    }));
    return typeof window === "undefined" ? [] : readCart();
  });

  useEffect(() => {
    if (!hydrated) return;
    const sync = () => setCart(readCart());
    if (!initialCart) sync();
    if (initialCart) return;
    window.addEventListener("storage", sync);
    window.addEventListener(STORAGE_KEYS.cartUpdatedEvent, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(STORAGE_KEYS.cartUpdatedEvent, sync);
    };
  }, [hydrated]);

  const resolvedLines: ResolvedCartLine[] = useMemo(
    () => initialProducts.length ? resolveCartAgainstCatalog(cart, initialProducts) : resolveCart(cart),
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
    if (initialCart) {
      const { productSlug, variationId } = lineSlugParts(slug);
      const product = initialProducts.find((item) => item.slug === productSlug);
      const serverItem = initialCart?.items.find((item) => item.product_id && item.product.slug === productSlug && (item.variation_id ?? null) === variationId);
      if (product && serverItem) void setCartQuantityAction({ productId: serverItem.product_id, variationId, quantity }).catch(() => setCart(cart));
    } else writeCart(next);
  };

  const remove = (slug: string) => {
    const next = cart.filter((line) => line.slug !== slug);
    setCart(next);
    if (initialCart) {
      const { productSlug, variationId } = lineSlugParts(slug);
      const product = initialProducts.find((item) => item.slug === productSlug);
      const serverItem = initialCart?.items.find((item) => item.product_id && item.product.slug === productSlug && (item.variation_id ?? null) === variationId);
      if (product && serverItem) void setCartQuantityAction({ productId: serverItem.product_id, variationId, quantity: 0 }).catch(() => setCart(cart));
    } else writeCart(next);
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
              <div className="cart-skeleton" aria-busy="true" aria-label="Loading your bag">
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

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="cart" />
      <main>
        {/* Editorial cart hero */}
        <section className="ed-cart-hero">
          <div className="ed-cart-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="ed-cart-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={84} />
          </div>
          <div className="site-shell ed-cart-hero-grid">
            <div className="ed-cart-hero-meta">
              <ChapterMark number="01" label="Your selection" />
              <p>
                Pieces you&apos;ve set aside. Chat with us to confirm
                availability, address and final pricing before you pay.
              </p>
            </div>
            <div className="ed-cart-hero-title">
              <h1>
                Your <em>bag</em>
              </h1>
              <div className="ed-cart-hero-meta-row">
                <span>
                  <span className="ed-cart-hero-count">
                    {resolvedLines.length}
                  </span>{" "}
                  piece{resolvedLines.length === 1 ? "" : "s"}
                </span>
                <span className="ed-cart-hero-divider" aria-hidden="true" />
                <span>
                  Subtotal{" "}
                  <strong>৳{formatBDT(subtotal)}</strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        {!resolvedLines.length ? (
          <section className="cart-section">
            <div className="site-shell">
              <div className="ed-cart-empty">
                <BrandMonogram size={88} withShimmer />
                <h2>Your bag is empty.</h2>
                <p>
                  Discover pieces you love, then chat with us before
                  you pay. We&apos;ll keep this bag warm for you.
                </p>
                <Link className="btn btn-primary" href="/shop">
                  Continue Shopping <Icon name="arrow" size={12} />
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <section className="cart-section">
            <div className="site-shell">
              <BackToLink href="/shop" align="right">
                Keep shopping the edit
              </BackToLink>

              <p className="ed-cart-lede" aria-live="polite">
                {bargainTooltip} Cart prices are not final — Rushayat
                revalidates availability and price in chat before
                confirmation.
              </p>

              <div className="ed-cart-grid">
                <div className="ed-cart-list">
                  <header className="ed-cart-list-head">
                    <span>In your bag</span>
                    <span>{resolvedLines.length} item(s)</span>
                  </header>
                  {resolvedLines.map((line, idx) => (
                    <article className="ed-cart-line" key={line.slug}>
                      <span className="ed-cart-line-num">
                        0{idx + 1}
                      </span>
                      <Link
                        href={`/product/${line.product.slug}`}
                        className="ed-cart-line-image"
                        aria-label={`View ${line.displayName}`}
                      >
                        <img
                          src={line.product.image}
                          alt={line.displayName}
                        />
                      </Link>
                      <div className="ed-cart-line-meta">
                        <Link
                          href={`/product/${line.product.slug}`}
                          className="ed-cart-line-name"
                        >
                          {line.displayName}
                        </Link>
                        <span className="ed-cart-line-cat">
                          {line.product.category}
                        </span>
                        <span className="ed-cart-line-price-each">
                          ৳{formatBDT(line.unitPrice)} each
                        </span>
                        <div className="ed-cart-line-controls">
                          <div className="ed-qty-stepper">
                            <button
                              type="button"
                              onClick={() =>
                                update(line.slug, line.quantity - 1)
                              }
                              aria-label={`Decrease ${line.displayName}`}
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
                              aria-label={`Increase ${line.displayName}`}
                            >
                              +
                            </button>
                          </div>
                          <button
                            type="button"
                            className="ed-cart-line-remove"
                            onClick={() => remove(line.slug)}
                            aria-label={`Remove ${line.displayName} from bag`}
                          >
                            <Icon name="x" size={11} /> Remove
                          </button>
                        </div>
                      </div>
                      <div className="ed-cart-line-aside">
                        <span className="ed-cart-line-aside-num">
                          {line.quantity} × ৳{formatBDT(line.unitPrice)}
                        </span>
                        <span className="ed-cart-line-aside-total">
                          ৳{formatBDT(line.lineSubtotal)}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>

                <aside
                  className="ed-cart-summary"
                  aria-labelledby="cart-summary-heading"
                >
                  <header className="ed-cart-summary-head">
                    <span className="eyebrow">Summary</span>
                    <h2 id="cart-summary-heading">
                      Order <em>summary</em>
                    </h2>
                  </header>

                  <ul className="ed-cart-summary-list">
                    <li>
                      <span>Product subtotal</span>
                      <strong>৳{formatBDT(subtotal)}</strong>
                    </li>
                    <li className="subtle">
                      <span>Delivery</span>
                      <span>Calculated at checkout</span>
                    </li>
                    <li className="total">
                      <span>Estimated total</span>
                      <strong>৳{formatBDT(subtotal)}</strong>
                    </li>
                  </ul>

                  <p className="ed-cart-summary-note">
                    Delivery charge and final price are calculated once
                    you have picked a delivery address. Rushayat
                    revalidates availability before final confirmation.
                  </p>

                  {bargainActive ? (
                    <div className="ed-cart-bargain-note">
                      <Icon name="info" size={14} />
                      <div>
                        <strong>Bargain is enabled</strong>
                        <span>
                          Propose a discount in chat — it applies to
                          your product subtotal only.
                        </span>
                      </div>
                    </div>
                  ) : null}

                  <div className="ed-cart-summary-actions">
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
            </div>
          </section>
        )}
      </main>

      {resolvedLines.length ? (
        <div className="cart-mobile-bar">
          <div className="site-shell cart-mobile-bar-inner">
            <div className="cart-mobile-bar-meta">
              <span className="cart-mobile-bar-label">Subtotal</span>
              <span className="cart-mobile-bar-amount">
                ৳{formatBDT(subtotal)}
              </span>
            </div>
            <div className="cart-mobile-bar-actions">
              <Link href="/checkout" className="btn btn-secondary btn-sm">
                <Icon name="arrow" size={11} /> Checkout
              </Link>
              <Link href="/chat" className="btn btn-primary btn-sm">
                <Icon name="chat" size={11} /> Chat &amp; pay
              </Link>
            </div>
          </div>
        </div>
      ) : null}
      <StorefrontFooter />
    </div>
  );
}