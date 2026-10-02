"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBDT, type Product } from "@/lib/catalog";
import Icon from "./Icon";
import type { Availability } from "@/lib/types";

export interface ProductCardProps {
  product: Product & { availability?: Availability; requestable?: boolean };
  variant?: "default" | "compact" | "minimal";
  showWishlist?: boolean;
}

/**
 * Editorial product card.
 *
 *   - Image with a subtle gold hairline frame and a
 *     hover lift that reveals a centered wishlist/quick-view
 *     affordance bar.
 *   - Below the image: a numbered eyebrow (e.g. "01"),
 *     product name in serif italic, a category label, a
 *     price block, and a loves counter treated like a
 *     magazine byline.
 *
 * The composition stays the same in all three variants —
 * `compact` and `minimal` only adjust sizing.
 */
export default function ProductCard({
  product,
  variant = "default",
  showWishlist = false,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [loved, setLoved] = useState(false);
  const [saved, setSaved] = useState(false);

  const isUnavailable = product.availability === "UNAVAILABLE";
  const isRequestable =
    product.availability === "REQUESTABLE" || product.requestable === true;
  const canPurchase = !isUnavailable;
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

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
          <span className="pc-name">{product.name}</span>
          <span className="pc-price-row">
            <span className="now">৳{formatBDT(product.price)}</span>
          </span>
        </span>
      </Link>
    );
  }

  return (
    <article
      className={
        "product-card" +
        (variant === "compact" ? " product-card-compact" : "") +
        (isUnavailable ? " pc-unavailable" : "")
      }
    >
      <div className="pc-image-wrap">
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
          </div>
          <div className="pc-image-frame-rule" aria-hidden="true" />
          <div className="pc-image-tag">
            <span className="pc-image-tag-num">R</span>
            <span className="pc-image-tag-rule" aria-hidden="true" />
            <span className="pc-image-tag-text">rushayat</span>
          </div>
        </Link>

        <div className="pc-topline">
          {discount ? (
            <span className="pc-discount">−{discount}%</span>
          ) : product.badge ? (
            <span className="pc-discount">{product.badge}</span>
          ) : (
            <span />
          )}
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
            onClick={() => setLoved(!loved)}
          >
            <Icon name={loved ? "heartFilled" : "heart"} size={15} />
          </button>
          {showWishlist ? (
            <button
              type="button"
              className={"pc-action" + (saved ? " is-active" : "")}
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
            >
              <Icon name={saved ? "check" : "paperclip"} size={15} />
            </button>
          ) : null}
          {canPurchase ? (
            <Link
              href={`/product/${product.slug}`}
              className="pc-action pc-action-view"
              aria-label={`View ${product.name}`}
            >
              <Icon name="eye" size={15} />
            </Link>
          ) : null}
        </div>
      </div>

      <div className="pc-meta">
        <div className="pc-meta-eyebrow">
          <span className="pc-meta-eyebrow-num">01</span>
          <span className="pc-meta-eyebrow-rule" aria-hidden="true" />
          <span className="pc-meta-eyebrow-cat">{product.category}</span>
        </div>
        <div className="pc-heading-row">
          <h3 className="pc-name">
            <Link href={`/product/${product.slug}`}>{product.name}</Link>
          </h3>
          <span className="pc-loves">
            <Icon name="heart" size={11} />
            {product.loves + (loved ? 1 : 0)}
          </span>
        </div>
        <div className="pc-price-row">
          {product.oldPrice ? (
            <del>৳{formatBDT(product.oldPrice)}</del>
          ) : null}
          <span className="now">৳{formatBDT(product.price)}</span>
          {discount ? <span className="pc-price-tag">−{discount}%</span> : null}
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