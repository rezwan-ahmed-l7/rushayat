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
          <div>
            <p className="eyebrow">Rushayat</p>
            <h1>Piece not found</h1>
            <p>We could not find that product.</p>
            <Link className="btn btn-primary" href="/shop">
              Back to Shop
            </Link>
          </div>
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const addToCart = () => {
    if (isUnavailable && !isRequestable) return;
    const cart = readCart();
    const lineSlug = activeVariation
      ? `${product.slug}::${activeVariation.id}`
      : product.slug;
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

  const isSaved = wishlist.isSaved(product.slug);
  const discount =
    oldPrice && oldPrice > effectivePrice
      ? Math.round(((oldPrice - effectivePrice) / oldPrice) * 100)
      : null;

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="shop" />
      <main>
        <section className="page-section">
          <div className="site-shell">
            <Link href="/shop" className="back-link">
              <Icon
                name="arrow"
                size={12}
                style={{ transform: "rotate(180deg)" }}
              />{" "}
              Back to Shop
            </Link>
          </div>
        </section>

        <section className="pdp">
          <div className="site-shell pdp-grid">
            <div className="pdp-gallery">
              <div className="pdp-gallery-main">
                {imageError ? (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "grid",
                      placeItems: "center",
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
              <div className="pdp-gallery-thumbs" aria-hidden="true">
                <div className="pdp-thumb is-active">
                  <img src={product.image} alt="" />
                </div>
              </div>
            </div>

            <div className="pdp-copy">
              <Link
                href={`/shop?category=${product.category}`}
                className="pdp-cat"
              >
                {product.category}
              </Link>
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

              <div className="pdp-price-row">
                {oldPrice ? (
                  <span className="pdp-price-old">৳{formatBDT(oldPrice)}</span>
                ) : null}
                <span className="pdp-price">৳{formatBDT(effectivePrice)}</span>
                {discount ? (
                  <span className="pdp-save">Save {discount}%</span>
                ) : null}
              </div>

              <p className="pdp-description">{product.description}</p>

              {product.hasVariations && product.variations?.length ? (
                <div className="pdp-variations">
                  <span className="pdp-variations-label">
                    Choose variation
                  </span>
                  <div className="pdp-variations-list" role="radiogroup">
                    {product.variations.map((variation) => {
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
                          {variation.name}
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

              {isUnavailable ? (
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
                <div className="pdp-qty" aria-label="Choose quantity">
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
                    "btn" + (isSaved ? " btn-primary" : " btn-secondary")
                  }
                  onClick={() => wishlist.toggle(product.slug)}
                  aria-pressed={isSaved}
                  aria-label={
                    isSaved ? "Remove from wishlist" : "Save to wishlist"
                  }
                >
                  <Icon name={isSaved ? "check" : "heart"} size={14} />
                  {isSaved ? "Saved" : "Save"}
                </button>
              </div>

              <div className="pdp-cta">
                {isUnavailable && isRequestable ? (
                  <Link className="btn btn-primary btn-block btn-lg" href="/chat">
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
                    className="btn btn-primary btn-block btn-lg"
                    onClick={addToCart}
                  >
                    {added ? (
                      <>
                        Added to bag <Icon name="check" size={14} />
                      </>
                    ) : (
                      <>
                        Add to bag <Icon name="bag" size={14} />
                      </>
                    )}
                  </button>
                )}
                <Link
                  className="btn btn-ghost"
                  href="/chat"
                  style={{ justifyContent: "center" }}
                >
                  <Icon name="chat" size={13} /> Ask about this piece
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
                    <strong>Tracked delivery</strong>
                    <span>Across all 64 districts</span>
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

              <ul className="pdp-bullets">
                {product.details.map((detail) => (
                  <li key={detail}>
                    <Icon name="check" size={13} />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="featured-section section">
            <div className="site-shell">
              <div className="featured-head">
                <div className="featured-text">
                  <p className="eyebrow">You may also like</p>
                  <h2>
                    Related <span className="text-italic">pieces</span>
                  </h2>
                </div>
                <Link className="btn btn-secondary" href="/shop">
                  See all
                  <Icon name="arrow" size={12} />
                </Link>
              </div>
              <div className="product-grid">
                {related.map((item) => (
                  <ProductCard
                    key={item.slug}
                    product={item}
                    showWishlist
                  />
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>
      <StorefrontFooter />
    </div>
  );
}