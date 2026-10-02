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
 * Handles all UI states required by the business rules:
 *  - normal
 *  - discounted
 *  - unavailable / requestable
 *  - broken image
 *  - long product name
 *  - loading (skeleton handled separately)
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
        className="product-card-minimal"
      >
        <span className="product-card-minimal-image">
          {imageError ? (
            <span className="product-card-image-fallback" aria-hidden="true">
              <Icon name="image" size={20} />
            </span>
          ) : (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              onError={() => setImageError(true)}
            />
          )}
        </span>
        <span className="product-card-minimal-meta">
          <strong>{product.name}</strong>
          <span>৳{formatBDT(product.price)}</span>
        </span>
      </Link>
    );
  }

  return (
    <article
      className={
        "product-card" +
        (variant === "compact" ? " product-card-compact" : "") +
        (isUnavailable ? " product-card-unavailable" : "")
      }
    >
      <div className="product-image-wrap">
        <Link
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="product-image-link"
        >
          {discount ? <span className="product-badge">−{discount}%</span> : null}
          {product.badge && !discount ? (
            <span className="product-badge product-badge-alt">{product.badge}</span>
          ) : null}
          {isUnavailable ? (
            <span className="product-state-tag product-state-tag-unavailable">
              {isRequestable ? "Request only" : "Unavailable"}
            </span>
          ) : null}
          {imageError ? (
            <span className="product-card-image-fallback" aria-hidden="true">
              <Icon name="image" size={32} />
            </span>
          ) : (
            <img
              src={product.image}
              alt={product.name}
              className="product-image"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          )}
        </Link>
        <div className="product-actions" aria-label={`Actions for ${product.name}`}>
          <button
            type="button"
            className={"product-action-btn" + (loved ? " is-active" : "")}
            aria-label={loved ? `Remove love from ${product.name}` : `Love ${product.name}`}
            aria-pressed={loved}
            onClick={() => setLoved(!loved)}
          >
            <Icon name={loved ? "heartFilled" : "heart"} size={17} />
          </button>
          {showWishlist ? (
            <button
              type="button"
              className={"product-action-btn" + (saved ? " is-active" : "")}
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
              className="product-action-btn"
              aria-label={`View ${product.name}`}
            >
              <Icon name="bag" size={17} />
            </Link>
          ) : null}
        </div>
      </div>
      <div className="product-info">
        <h3 className="product-name">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-meta">
          <div className="price">
            {product.oldPrice ? <del>৳{formatBDT(product.oldPrice)}</del> : null}
            <strong>৳{formatBDT(product.price)}</strong>
          </div>
          <span className="love-count" aria-label={`${product.loves} loves`}>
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