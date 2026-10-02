"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBDT, type Product } from "@/lib/catalog";
import Icon from "./Icon";
import type { Availability } from "@/lib/types";

/**
 * Reusable product card. Used on:
 *  - Shop listing
 *  - Homepage featured row
 *  - Related products on product detail
 *  - Wishlist
 *  - Cart mini-previews
 *
 * Three variants:
 *  - default: full grid card with image, badges, actions
 *  - compact: smaller padding (used in side panels)
 *  - minimal: horizontal row (used in cart previews)
 *
 * States covered:
 *  - normal
 *  - discounted
 *  - unavailable / requestable
 *  - broken image
 *  - long product name
 *
 * Stock numbers are NEVER shown. Love counts are public
 * social proof and remain separate from any review or
 * purchase count.
 */
export interface ProductCardProps {
  product: Product & { availability?: Availability; requestable?: boolean };
  variant?: "default" | "compact" | "minimal";
  showWishlist?: boolean;
}

export default function ProductCard({
  product,
  variant = "default",
  showWishlist = false,
}: ProductCardProps) {
  const [imageError, setImageError] = useState(false);
  const [loved, setLoved] = useState(false);
  const [saved, setSaved] = useState(false);

  const isUnavailable = product.availability === "UNAVAILABLE";
  const isRequestable = product.availability === "REQUESTABLE" || product.requestable === true;
  const canPurchase = !isUnavailable;
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : null;

  if (variant === "minimal") {
    return (
      <Link
        href={`/product/${product.slug}`}
        className="product-card pc-minimal"
      >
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
          {discount ? (
            <span className="pc-discount">−{discount}%</span>
          ) : null}
          {product.badge && !discount ? (
            <span className="pc-discount" style={{ background: "rgba(42, 37, 33, 0.85)" }}>
              {product.badge}
            </span>
          ) : null}
          {isUnavailable ? (
            <span className="pc-tag badge badge-warning">
              {isRequestable ? "Request only" : "Unavailable"}
            </span>
          ) : null}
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
        </Link>
        <div className="pc-actions" aria-label={`Actions for ${product.name}`}>
          <button
            type="button"
            className={"pc-action" + (loved ? " is-active" : "")}
            aria-label={loved ? `Remove love from ${product.name}` : `Love ${product.name}`}
            aria-pressed={loved}
            onClick={() => setLoved(!loved)}
          >
            <Icon name={loved ? "heartFilled" : "heart"} size={17} />
          </button>
          {showWishlist ? (
            <button
              type="button"
              className={"pc-action" + (saved ? " is-active" : "")}
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
              aria-pressed={saved}
              onClick={() => setSaved(!saved)}
            >
              <Icon name={saved ? "check" : "paperclip"} size={17} />
            </button>
          ) : null}
          {canPurchase ? (
            <Link
              href={`/product/${product.slug}`}
              className="pc-action"
              aria-label={`View ${product.name}`}
            >
              <Icon name="bag" size={17} />
            </Link>
          ) : null}
        </div>
      </div>
      <div className="pc-meta">
        <h3 className="pc-name">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="pc-price-row">
          {product.oldPrice ? (
            <del>৳{formatBDT(product.oldPrice)}</del>
          ) : null}
          <span className="now">৳{formatBDT(product.price)}</span>
        </div>
        <div className="pc-foot">
          <span className="pc-loves">
            <Icon name="heart" size={11} /> {product.loves + (loved ? 1 : 0)}
          </span>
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