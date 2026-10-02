"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { LoadingState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { formatBDT, getProduct, products } from "@/lib/catalog";
import { readCart, writeCart } from "@/lib/cart";

export default function ProductPageContent({ slug }: { slug: string }) {
  const hydrated = useHasMounted();

  const product = getProduct(slug);
  const [quantity_, setQuantity] = useState(1);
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
  const availability = activeVariation?.availability ?? product?.availability ?? "AVAILABLE";
  const isUnavailable = availability === "UNAVAILABLE";
  const isRequestable = availability === "REQUESTABLE" || product?.requestable === true;

  if (!hydrated) {
    return (
      <>
        <StorefrontHeader activeNav="shop" />
        <main>
          <LoadingState label="Loading product…" />
        </main>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <StorefrontHeader activeNav="shop" />
        <main className="not-found-page">
          <div>
            <p className="eyebrow">Rushayat</p>
            <h1>Piece not found</h1>
            <p>We could not find that product.</p>
            <Link className="button button-primary" href="/shop">Back to Shop</Link>
          </div>
        </main>
        <StorefrontFooter />
      </>
    );
  }

  const addToCart = () => {
    if (isUnavailable && !isRequestable) return;
    const cart = readCart();
    const lineSlug = activeVariation
      ? `${product.slug}::${activeVariation.id}`
      : product.slug;
    const existing = cart.find((line) => line.slug === lineSlug);
    if (existing) existing.quantity += quantity_;
    else cart.push({ slug: lineSlug, quantity: quantity_ });
    writeCart(cart);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const related = products
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .slice(0, 4);

  const isSaved = wishlist.isSaved(product.slug);

  return (
    <>
      <StorefrontHeader activeNav="shop" />
      <main>
        <section className="page-section">
          <div className="site-shell" style={{ marginBottom: 8 }}>
            <Link href="/shop" className="back-link">
              <span aria-hidden="true">←</span> Back to Shop
            </Link>
          </div>
        </section>

        <section className="product-detail-section">
          <div className="site-shell product-detail-grid">
            <div className="product-detail-image">
              {imageError ? (
                <div
                  style={{
                    width: "100%",
                    aspectRatio: "1",
                    display: "grid",
                    placeItems: "center",
                    background: "#eee7de",
                    color: "var(--taupe)",
                  }}
                  aria-label="Image could not be displayed"
                >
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
            </div>
            <div className="product-detail-copy">
              <Link
                href={`/shop?category=${product.category}`}
                className="detail-category"
              >
                {product.category}
              </Link>
              <h1>{product.name}</h1>
              <div className="detail-love" aria-label={`${product.loves} loves`}>
                <Icon name="heart" size={12} /> {product.loves} loves
              </div>
              <div className="detail-price">
                {oldPrice ? <del>৳{formatBDT(oldPrice)}</del> : null}
                <strong>৳{formatBDT(effectivePrice)}</strong>
                {activeVariation ? (
                  <span style={{ fontSize: 11, color: "var(--brown-soft)", marginLeft: 6 }}>
                    for {activeVariation.name}
                  </span>
                ) : null}
              </div>
              <p className="detail-description">{product.description}</p>

              {product.hasVariations && product.variations?.length ? (
                <div className="variation-selector" aria-label="Choose variation">
                  <span>Variation</span>
                  <div className="variation-row">
                    {product.variations.map((variation) => {
                      const isSelected = selectedVariation === variation.id;
                      const isUnavailableV = variation.availability === "UNAVAILABLE";
                      return (
                        <button
                          type="button"
                          key={variation.id}
                          className={
                            "variation-pill" +
                            (isSelected ? " selected" : "") +
                            (isUnavailableV ? " disabled" : "")
                          }
                          aria-pressed={isSelected}
                          aria-disabled={isUnavailableV}
                          onClick={() => !isUnavailableV && setSelectedVariation(variation.id)}
                        >
                          {variation.name}
                          {variation.price ? (
                            <span className="variation-meta">
                              ৳{formatBDT(variation.price)}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {isUnavailable ? (
                <div className="notice-panel warning" style={{ marginTop: 8 }}>
                  <strong>{isRequestable ? "Currently request-only" : "Currently unavailable"}</strong>
                  <span>
                    {isRequestable
                      ? "This piece is not in stock. Send a request and Rushayat will let you know if it can be sourced for you."
                      : "This piece is not available right now. Please check back later."}
                  </span>
                </div>
              ) : (
                <div className="detail-notice">
                  <strong>Chat before you pay</strong>
                  <span>Confirm availability, price and your order with Rushayat before payment.</span>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  margin: "16px 0 18px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span style={{ fontSize: 9, letterSpacing: ".13em", textTransform: "uppercase", color: "#7f7267" }}>
                    Quantity
                  </span>
                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity_ - 1))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span aria-live="polite">{quantity_}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity(quantity_ + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  className={"button" + (isSaved ? "" : " button-secondary")}
                  onClick={() => wishlist.toggle(product.slug)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                  style={{
                    minHeight: 44,
                    borderColor: isSaved ? "var(--brown)" : "var(--line)",
                    background: isSaved ? "var(--brown)" : "white",
                    color: isSaved ? "white" : "var(--brown)",
                  }}
                >
                  <Icon name={isSaved ? "check" : "heart"} size={14} />{" "}
                  {isSaved ? "Saved" : "Save"}
                </button>
              </div>

              {isUnavailable && isRequestable ? (
                <Link className="button button-primary detail-add" href="/chat">
                  Request this piece
                </Link>
              ) : isUnavailable ? (
                <button
                  type="button"
                  className="button detail-add"
                  disabled
                  aria-disabled="true"
                >
                  Currently unavailable
                </button>
              ) : (
                <button
                  type="button"
                  className="button button-primary detail-add"
                  onClick={addToCart}
                >
                  {added ? "Added to Bag ✓" : "Add to Bag"}
                </button>
              )}

              <Link className="detail-chat-link" href="/chat">
                Continue to Chat →
              </Link>

              <div className="detail-points">
                {product.details.map((detail) => (
                  <div key={detail}>✓ <span>{detail}</span></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="related-section">
            <div className="site-shell">
              <div className="section-heading">
                <p className="eyebrow">You may also like</p>
                <h2>Related pieces</h2>
              </div>
              <div className="shop-product-grid">
                {related.map((item) => (
                  <ProductCard key={item.slug} product={item} showWishlist />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <StorefrontFooter />
    </>
  );
}