"use client";

import { useState } from "react";
import Link from "next/link";
import { formatBDT, type Product as CatalogProduct } from "@/lib/catalog";
import Icon from "@/components/shared/Icon";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { readCart, writeCart } from "@/lib/cart";
import { STORAGE_KEYS } from "@/lib/store/keys";
import type { Availability } from "@/lib/types";
import { addToCartAction } from "@/lib/cart/actions";

export type Product = CatalogProduct & {
  availability?: Availability;
  requestable?: boolean;
  rating?: number;
  reviewCount?: number;
  stockCount?: number;
};

export interface ProductCardProps {
  product: Product;
  variant?: "default" | "compact" | "minimal";
  showWishlist?: boolean;
  index?: number;
}

/**
 * Editorial product card.
 *
 * Composition (default variant):
 *
 *   ┌──────────────────────────────┐
 *   │  [01]   [discount / badge]   │  topline
 *   │                              │
 *   │        [ product image ]     │  image area
 *   │                              │
 *   │  [love] [save] [view] [bag] │  actions (hover)
 *   ├──────────────────────────────┤
 *   │  01 · category               │  meta eyebrow
 *   │  Product Name      ♡ 24     │  heading + loves
 *   │  ৳price  −old  −15%         │  price block
 *   │  [unavailable note]         │  optional note
 *   └──────────────────────────────┘
 *
 * The love and save actions are integrated with the real
 * wishlist hook so the in-card state matches the dedicated
 * wishlist page and the header counter.
 */
export default function ProductCard({
  product,
  variant = "default",
  showWishlist = true,
  index,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [loved, setLoved] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const wishlist = useWishlist();
  const mounted = useHasMounted();

  const isUnavailable = product.availability === "UNAVAILABLE";
  const isRequestable =
    product.availability === "REQUESTABLE" || product.requestable === true;
  const canPurchase = !isUnavailable && !isRequestable;
  // Only honour the persisted wishlist state after mount; otherwise
  // the SSR-rendered HTML (saved=false) would mismatch the
  // client-hydrated HTML (saved=true once localStorage is read).
  const saved = mounted && wishlist.isSaved(product.slug);

  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  const totalLoves = product.loves + (loved ? 1 : 0);
  const inStock =
    typeof product.stockCount === "number" && product.stockCount > 0
      ? product.stockCount
      : null;

  async function quickAdd() {
    if (!canPurchase) return;
    try {
      const result = await addToCartAction({ productId: product.id, quantity: 1 });
      if (result.ok) {
        window.dispatchEvent(new Event(STORAGE_KEYS.cartUpdatedEvent));
      } else {
        const cart = readCart();
        const existing = cart.find((line) => line.slug === product.slug);
        if (existing) existing.quantity += 1;
        else cart.push({ slug: product.slug, quantity: 1 });
        writeCart(cart);
      }
    } catch {
      const cart = readCart();
      const existing = cart.find((line) => line.slug === product.slug);
      if (existing) existing.quantity += 1;
      else cart.push({ slug: product.slug, quantity: 1 });
      writeCart(cart);
    }
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  }

  function toggleSave() {
    void wishlist.toggle(product.slug, product.id);
  }

  function toggleLove(event: React.MouseEvent | React.KeyboardEvent) {
    event.preventDefault();
    event.stopPropagation();
    setLoved(!loved);
  }

  if (variant === "minimal") {
    return (
      <Link href={`/product/${product.slug}`} className="product-card pc-minimal">
        <span className="pc-image-wrap">
          {imageError ? (
            <span className="pc-fallback" aria-hidden="true">
              <Icon name="image" size={20} />
            </span>
          ) : (
            <img
              src={product.image}
              alt={product.name}
              className="pc-image"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          )}
        </span>
        <span className="pc-meta">
          <span className="pc-minimal-eyebrow">
            {product.category}
          </span>
          <span className="pc-name">{product.name}</span>
          <span className="pc-price-row">
            {product.oldPrice ? (
              <del className="pc-minimal-old">৳{formatBDT(product.oldPrice)}</del>
            ) : null}
            <span className="now">৳{formatBDT(product.price)}</span>
          </span>
        </span>
        <span className="pc-minimal-arrow" aria-hidden="true">
          →
        </span>
      </Link>
    );
  }

  const indexLabel = typeof index === "number" ? `0${index + 1}` : null;

  return (
    <article
      className={
        "product-card" +
        (variant === "compact" ? " product-card-compact" : "") +
        (isUnavailable ? " pc-unavailable" : "") +
        (saved ? " pc-saved" : "") +
        (loved ? " pc-loved" : "")
      }
    >
      <div className="pc-image-wrap">
        <span className="pc-image-frame-corner pc-image-frame-corner-tl" aria-hidden="true" />
        <span className="pc-image-frame-corner pc-image-frame-corner-br" aria-hidden="true" />
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="pc-link"
        >
          <div className="pc-image-frame">
            {imageError ? (
              <span className="pc-fallback" aria-hidden="true">
                <Icon name="image" size={32} />
              </span>
            ) : (
              <img
                src={product.image}
                alt={product.name}
                className="pc-image"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            )}
            <span className="pc-image-vignette" aria-hidden="true" />
          </div>
        </Link>

        <div className="pc-topline">
          <div className="pc-topline-left">
            {indexLabel ? (
              <span className="pc-index">{indexLabel}</span>
            ) : null}
            {discount ? (
              <span className="pc-discount">−{discount}%</span>
            ) : product.badge ? (
              <span className="pc-discount is-badge">{product.badge}</span>
            ) : null}
          </div>
          {isUnavailable ? (
            <span className="pc-tag">
              {isRequestable ? "Request only" : "Unavailable"}
            </span>
          ) : null}
        </div>

        <div
          className="pc-actions"
          aria-label={`Actions for ${product.name}`}
        >
          <button
            type="button"
            className={"pc-action" + (loved ? " is-active" : "")}
            aria-label={loved ? `Remove love from ${product.name}` : `Love ${product.name}`}
            aria-pressed={loved}
            onClick={toggleLove}
          >
            <Icon name={loved ? "heartFilled" : "heart"} size={14} />
            <span className="pc-action-label">
              {loved ? "Loved" : "Love"}
            </span>
          </button>
          {showWishlist ? (
            <button
              type="button"
              className={"pc-action" + (saved ? " is-active" : "")}
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              aria-pressed={saved}
              onClick={toggleSave}
            >
              <Icon name={saved ? "check" : "paperclip"} size={14} />
              <span className="pc-action-label">
                {saved ? "Saved" : "Save"}
              </span>
            </button>
          ) : null}
          <Link
            href={`/product/${product.slug}`}
            className="pc-action pc-action-view"
            aria-label={`View ${product.name}`}
          >
            <Icon name="eye" size={14} />
            <span className="pc-action-label">View</span>
          </Link>
          {canPurchase ? (
            <button
              type="button"
              className={
                "pc-action pc-action-bag" + (justAdded ? " is-added" : "")
              }
              aria-label={`Add ${product.name} to bag`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                void quickAdd();
              }}
            >
              <Icon name={justAdded ? "check" : "bag"} size={14} />
              <span className="pc-action-label">
                {justAdded ? "Added" : "Bag"}
              </span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="pc-meta">
        <div className="pc-meta-eyebrow">
          {indexLabel ? (
            <>
              <span className="pc-meta-eyebrow-num">{indexLabel}</span>
              <span className="pc-meta-eyebrow-rule" aria-hidden="true" />
            </>
          ) : null}
          <span className="pc-meta-eyebrow-cat">{product.category}</span>
        </div>
        <h3 className="pc-name">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        {product.description ? (
          <p className="pc-blurb">{product.description}</p>
        ) : null}
        <div className="pc-meta-foot">
          <div className="pc-price-row">
            {product.oldPrice ? (
              <del className="pc-price-old">
                ৳{formatBDT(product.oldPrice)}
              </del>
            ) : null}
            <span className="now">৳{formatBDT(product.price)}</span>
            {discount ? (
              <span className="pc-price-tag">−{discount}%</span>
            ) : null}
          </div>
          <div className="pc-meta-foot-right">
            <span className="pc-loves" aria-label={`${totalLoves} loves`}>
              <Icon
                name={loved ? "heartFilled" : "heart"}
                size={11}
              />
              {totalLoves}
            </span>
            {inStock !== null && inStock <= 5 ? (
              <span className="pc-low-stock" aria-label={`Only ${inStock} left`}>
                <span className="pc-low-stock-dot" aria-hidden="true" />
                Only {inStock} left
              </span>
            ) : null}
            {saved ? (
              <span
                className="pc-saved-tag"
                aria-live="polite"
                title="In your wishlist"
              >
                <Icon name="check" size={10} /> Saved
              </span>
            ) : null}
          </div>
        </div>
        {isUnavailable && isRequestable ? (
          <p className="product-card-note">
            Not in stock right now — you can request it.
          </p>
        ) : null}
      </div>
    </article>
  );
}