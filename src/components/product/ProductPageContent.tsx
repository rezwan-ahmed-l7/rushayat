"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { LoadingState, EmptyState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  ChapterMark,
} from "@/components/shared/Brand";
import { BackToLink } from "@/components/shared/Brand";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { formatBDT, products, type Product } from "@/lib/catalog";
import { readCart, writeCart, encodeCartSlug } from "@/lib/cart";

export default function ProductPageContent({ slug, initialProduct, initialImages = [] }: { slug: string; initialProduct: Product | null; initialImages?: string[] }) {
  const hydrated = useHasMounted();

  const product = initialProduct;
  const [quantity, setQuantity] = useState(1);
  const [selectedVariation, setSelectedVariation] = useState<string | null>(
    product?.hasVariations && product.variations?.[0]
      ? product.variations[0].id
      : null,
  );
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const wishlist = useWishlist();

  const activeVariation = useMemo(() => {
    if (!product?.hasVariations || !selectedVariation) return null;
    return product.variations?.find((v) => v.id === selectedVariation) ?? null;
  }, [product, selectedVariation]);

  const effectivePrice = activeVariation?.price ?? product?.price ?? 0;
  const oldPrice = activeVariation?.oldPrice ?? product?.oldPrice;
  const availability =
    activeVariation?.availability ?? product?.availability ?? "AVAILABLE";
  const isUnavailable = availability === "UNAVAILABLE";
  const isRequestable =
    availability === "REQUESTABLE" || product?.requestable === true;

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="shop" />
        <main>
          <LoadingState label="Loading product…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="shop" />
        <main className="not-found-page">
          <div className="site-shell">
            <EmptyState
              icon="info"
              title="Piece not found"
              description="We could not find that product. It may have been moved or is no longer available."
              action={
                <Link className="btn btn-primary" href="/shop">
                  Back to the shop <Icon name="arrow" size={12} />
                </Link>
              }
            />
          </div>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const addToCart = () => {
    // Defensive guard: REQUESTABLE pieces are not in stock, so even
    // if some other code path tries to invoke this, never add them
    // to the cart. They go through the chat-based request flow.
    if (isRequestable) return;
    if (isUnavailable) return;
    const cart = readCart();
    const lineSlug = encodeCartSlug(
      product.slug,
      activeVariation?.id ?? null,
    );
    const existing = cart.find((line) => line.slug === lineSlug);
    if (existing) existing.quantity += quantity;
    else cart.push({ slug: lineSlug, quantity });
    writeCart(cart);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const related = products
    .filter(
      (item) => item.slug !== product.slug && item.category === product.category,
    )
    .slice(0, 4);

  const isSaved = hydrated && wishlist.isSaved(product.slug);
  const discount =
    oldPrice && oldPrice > effectivePrice
      ? Math.round(((oldPrice - effectivePrice) / oldPrice) * 100)
      : null;

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="shop" />
      <main>
        {/* Top breadcrumb + back */}
        <section className="pdp-breadcrumb">
          <div className="site-shell pdp-back-row">
            <BackToLink href="/shop">Back to the collection</BackToLink>
            <nav className="pdp-breadcrumb-meta" aria-label="Breadcrumb">
              <Link href="/shop">Shop</Link>
              <span aria-hidden="true">/</span>
              <Link href={`/shop?category=${encodeURIComponent(product.category)}`}>
                <span className="pdp-breadcrumb-meta-cat">{product.category}</span>
              </Link>
            </nav>
          </div>
        </section>

        {/* Editorial PDP */}
        <section className="pdp">
          <div className="pdp-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="pdp-butterfly" aria-hidden="true">
            <BrandButterfly size={80} />
          </div>
          <div className="site-shell pdp-grid">
            <div className="pdp-gallery">
              <ChapterMark number="R" label="From the edit" />
              <div className="pdp-gallery-main">
                {imageError ? (
                  <div className="pdp-gallery-fallback" aria-label="Image could not be displayed">
                    <Icon name="image" size={48} />
                  </div>
                ) : (
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    onError={() => setImageError(true)}
                  />
                )}
                <span className="pdp-gallery-stamp">
                  <BrandMonogram size={40} withRing={false} />
                  <span>Rushayat · 01</span>
                </span>
              </div>
              <div className="pdp-gallery-meta">
                <div className="pdp-gallery-meta-item">
                  <span>Finish</span>
                  <strong>Hand-finished</strong>
                </div>
                <div className="pdp-gallery-meta-item">
                  <span>Origin</span>
                  <strong>Bangladesh</strong>
                </div>
                <div className="pdp-gallery-meta-item">
                  <span>Edition</span>
                  <strong>Volume 01</strong>
                </div>
              </div>
            </div>

            <div className="pdp-copy">
              <span className="pdp-eyebrow">
                <span className="pdp-eyebrow-rule" aria-hidden="true" />
                {product.category}
              </span>
              <h1 className="pdp-title">{product.name}</h1>

              <div className="pdp-meta-row">
                <span aria-label={`${product.loves} loves`}>
                  <Icon name="heart" size={12} /> {product.loves} loves
                </span>
                <span className="dot" aria-hidden="true" />
                <span>Hand-finished</span>
                <span className="dot" aria-hidden="true" />
                <span>Made in Bangladesh</span>
              </div>

              <div className="pdp-price-block">
                <div className="pdp-price-block-stack">
                  {oldPrice ? (
                    <span className="pdp-price-old">৳{formatBDT(oldPrice)}</span>
                  ) : null}
                  <span className="pdp-price">৳{formatBDT(effectivePrice)}</span>
                </div>
                {discount ? (
                  <span className="pdp-save">
                    <span>Save {discount}%</span>
                    <span className="pdp-save-rule" aria-hidden="true" />
                    <span>Vol 01</span>
                  </span>
                ) : null}
              </div>

              <p className="pdp-description">{product.description}</p>

              {product.hasVariations && product.variations?.length ? (
                <div className="pdp-variations">
                  <span className="pdp-variations-label">
                    <span>Choose variation</span>
                    <span className="pdp-variations-num">
                      {product.variations.length} options
                    </span>
                  </span>
                  <div className="pdp-variations-list" role="radiogroup">
                    {product.variations.map((variation, idx) => {
                      const isSelected = selectedVariation === variation.id;
                      const isUnavailableV =
                        variation.availability === "UNAVAILABLE";
                      return (
                        <button
                          type="button"
                          key={variation.id}
                          className={
                            "pdp-variation" +
                            (isSelected ? " is-active" : "") +
                            (isUnavailableV ? " is-disabled" : "")
                          }
                          role="radio"
                          aria-checked={isSelected}
                          aria-disabled={isUnavailableV}
                          onClick={() =>
                            !isUnavailableV && setSelectedVariation(variation.id)
                          }
                        >
                          <span className="pdp-variation-num">
                            0{idx + 1}
                          </span>
                          <span className="pdp-variation-name">
                            {variation.name}
                          </span>
                          {variation.price ? (
                            <span className="v-price">
                              ৳{formatBDT(variation.price)}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {isUnavailable || isRequestable ? (
                <div className="pdp-notice is-warning">
                  <Icon name="warning" size={16} />
                  <div>
                    <strong>
                      {isRequestable
                        ? "Currently request-only"
                        : "Currently unavailable"}
                    </strong>
                    <span>
                      {isRequestable
                        ? "This piece is not in stock. Send a request and Rushayat will let you know if it can be sourced for you."
                        : "This piece is not available right now. Please check back later."}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pdp-notice">
                  <Icon name="chat" size={16} />
                  <div>
                    <strong>Chat before you pay</strong>
                    <span>
                      Confirm availability, price and your order with
                      Rushayat before payment.
                    </span>
                  </div>
                </div>
              )}

              <div className="pdp-actions">
                <div className="ed-qty-stepper" aria-label="Choose quantity">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty" aria-live="polite">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className={
                    "pdp-wishlist" + (isSaved ? " is-active" : "")
                  }
                  onClick={() => wishlist.toggle(product.slug)}
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved ? "Remove from wishlist" : "Save to wishlist"
                  }
                >
                  <Icon name={isSaved ? "heartFilled" : "heart"} size={14} />
                  <span>{isSaved ? "Saved" : "Save for later"}</span>
                </button>
              </div>

              <div className="pdp-cta">
                {isRequestable ? (
                  <Link
                    className="btn btn-primary btn-block btn-lg"
                    href="/chat"
                    data-testid="pdp-request-cta"
                  >
                    Request this piece
                    <Icon name="arrow" size={12} />
                  </Link>
                ) : isUnavailable ? (
                  <button
                    type="button"
                    className="btn btn-block btn-lg"
                    disabled
                    aria-disabled="true"
                  >
                    Currently unavailable
                  </button>
                ) : (
                  <button
                    type="button"
                    className="pdp-cta-button"
                    onClick={addToCart}
                    aria-live="polite"
                    data-testid="pdp-add-to-bag"
                  >
                    <span className="pdp-cta-button-rule" aria-hidden="true" />
                    <span className="pdp-cta-button-text">
                      {added ? (
                        <>
                          Added to bag <Icon name="check" size={14} />
                        </>
                      ) : (
                        <>
                          Add to bag <Icon name="bag" size={14} />
                        </>
                      )}
                    </span>
                    <span className="pdp-cta-button-rule" aria-hidden="true" />
                  </button>
                )}
                <Link
                  className="pdp-cta-chat"
                  href="/chat"
                >
                  <Icon name="chat" size={13} />
                  <span>Ask about this piece</span>
                  <span className="pdp-cta-chat-arrow" aria-hidden="true">→</span>
                </Link>
              </div>

              <div className="pdp-trust">
                <div className="item">
                  <Icon name="shield" size={16} />
                  <div>
                    <strong>Handpicked</strong>
                    <span>Curated with care</span>
                  </div>
                </div>
                <div className="item">
                  <Icon name="truck" size={16} />
                  <div>
                    <strong>Delivery Tracking</strong>
                    <span>CarryBee shipment updates</span>
                  </div>
                </div>
                <div className="item">
                  <Icon name="chat" size={16} />
                  <div>
                    <strong>Real chat</strong>
                    <span>No bots, just us</span>
                  </div>
                </div>
              </div>

              <hr className="pdp-divider" />

              <div className="pdp-details">
                <span className="pdp-details-eyebrow">What you receive</span>
                <ul className="pdp-bullets">
                  {product.details.map((detail, idx) => (
                    <li key={detail}>
                      <span className="pdp-bullet-num">0{idx + 1}</span>
                      <Icon name="check" size={13} />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="ed-related">
            <div className="site-shell">
              <header className="ed-section-head">
                <div>
                  <ChapterMark number="02" label="You may also like" />
                  <h2 className="ed-section-title">
                    Related <em>pieces</em>
                  </h2>
                </div>
                <p className="ed-section-lede">
                  A handful of siblings — chosen from the same shelf so the
                  edit feels coherent.
                </p>
              </header>
              <div className="product-grid">
                {related.map((item) => (
                  <ProductCard
                    key={item.slug}
                    product={item}
                    showWishlist
                  />
                ))}
              </div>
              <div className="ed-related-foot">
                <Link href="/shop" className="ed-related-foot-link">
                  See the entire collection <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <StorefrontFooter />
    </div>
  );
}