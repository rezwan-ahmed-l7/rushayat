"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { LoadingState, EmptyState } from "@/components/shared/States";
import {
  BrandButterfly,
  BrandFlower,
  BrandLogo,
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { formatBDT, products } from "@/lib/catalog";
import { writeWishlist } from "@/lib/client-storage/wishlist";
import { readCart, writeCart } from "@/lib/cart";
import { safeDate } from "@/lib/safe";
import { STORAGE_KEYS } from "@/lib/store/keys";

type ShareState = "idle" | "copied" | "shared" | "unsupported";

function formatAddedDate(iso: string): string {
  const added = safeDate(iso);
  if (!added) return "";
  const days = Math.floor(
    (Date.now() - added.getTime()) / (24 * 60 * 60_000),
  );
  if (days < 1) return "Saved today";
  if (days === 1) return "Saved yesterday";
  if (days < 7) return `Saved ${days} days ago`;
  if (days < 30) return `Saved ${Math.floor(days / 7)} weeks ago`;
  return `Saved ${Math.floor(days / 30)} months ago`;
}

export default function WishlistContent() {
  const hydrated = useHasMounted();
  const wishlist = useWishlist();
  const [shareState, setShareState] = useState<ShareState>("idle");

  const items = useMemo(
    () =>
      wishlist.items
        .map((entry) => {
          const product = products.find((p) => p.slug === entry.slug);
          return product
            ? { product, addedAt: entry.addedAt }
            : null;
        })
        .filter(
          (entry): entry is {
            product: (typeof products)[number];
            addedAt: string;
          } => Boolean(entry),
        ),
    [wishlist.items],
  );

  const totalValue = items.reduce(
    (sum, item) => sum + item.product.price,
    0,
  );

  const removeAll = () => {
    if (items.length === 0) return;
    writeWishlist([]);
    window.dispatchEvent(new Event(STORAGE_KEYS.wishlistUpdatedEvent));
  };

  const moveAllToBag = () => {
    if (items.length === 0) return;
    const cart = readCart();
    items.forEach((entry) => {
      const slug = entry.product.slug;
      const existing = cart.find((line) => line.slug === slug);
      if (existing) existing.quantity += 1;
      else cart.push({ slug, quantity: 1 });
    });
    writeCart(cart);
    window.dispatchEvent(new Event(STORAGE_KEYS.cartUpdatedEvent));
  };

  const shareList = async () => {
    if (items.length === 0) return;
    const lines = items.map(
      (entry, idx) =>
        `${idx + 1}. ${entry.product.name} — ৳${formatBDT(entry.product.price)}`,
    );
    const text =
      `My Rushayat wishlist\n\n` +
      lines.join("\n") +
      `\n\nBrowse the collection: ${
        typeof window !== "undefined" ? window.location.origin : "rushayat"
      }/shop`;
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        typeof navigator.canShare === "function"
      ) {
        await navigator.share({
          title: "My Rushayat wishlist",
          text,
          url:
            typeof window !== "undefined"
              ? `${window.location.origin}/shop`
              : "/shop",
        });
        setShareState("shared");
      } else if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(text);
        setShareState("copied");
      } else {
        setShareState("unsupported");
      }
    } catch {
      setShareState("idle");
    }
    window.setTimeout(() => setShareState("idle"), 2400);
  };

  if (!hydrated) {
    return (
      <div className="page-shell">
        <StorefrontHeader activeNav="account" />
        <main>
          <LoadingState label="Loading wishlist…" />
        </main>
        <StorefrontFooter />
      </div>
    );
  }

  const shareLabel =
    shareState === "copied"
      ? "Copied to clipboard"
      : shareState === "shared"
        ? "Shared"
        : shareState === "unsupported"
          ? "Copy not supported"
          : "Share list";

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section
          className="ed-wishlist-hero"
          aria-labelledby="wishlist-heading"
        >
          <div className="ed-wishlist-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={460} />
          </div>
          <div className="ed-wishlist-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={72} />
          </div>
          <div className="site-shell ed-wishlist-hero-grid">
            <div className="ed-wishlist-hero-meta">
              <ChapterMark number="05" label="Your private list" />
              <p>
                Pieces you save stay private to you. They are different
                from Love reactions — Loves are public, wishlist items
                are not.
              </p>
              <ul className="ed-wishlist-hero-stats" aria-label="Wishlist totals">
                <li>
                  <span className="ed-wishlist-hero-stat-num">
                    {String(items.length).padStart(2, "0")}
                  </span>
                  <span className="ed-wishlist-hero-stat-label">
                    saved piece{items.length === 1 ? "" : "s"}
                  </span>
                </li>
                <li>
                  <span className="ed-wishlist-hero-stat-num is-tabular">
                    ৳{formatBDT(totalValue)}
                  </span>
                  <span className="ed-wishlist-hero-stat-label">
                    total value
                  </span>
                </li>
                {items.length > 0 ? (
                  <li>
                    <span className="ed-wishlist-hero-stat-num">
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <span className="ed-wishlist-hero-stat-label">
                      ready to move to bag
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
            <div className="ed-wishlist-hero-title">
              <h1 id="wishlist-heading">
                <em>Wishlist.</em>
              </h1>
              <p className="ed-wishlist-hero-meta-row">
                A small archive of pieces you&apos;d like to come back
                to.
              </p>
            </div>
          </div>
        </section>

        <section className="ed-wishlist-section">
          <div className="site-shell">
            <BackToLink href="/account" align="right">
              Back to account
            </BackToLink>

            {items.length === 0 ? (
              <EmptyState
                icon="heart"
                title="Nothing saved yet"
                description="Browse the shop and save your favourites for later."
                action={
                  <div className="ed-wishlist-empty-actions">
                    <Link href="/shop" className="btn btn-primary">
                      <Icon name="bag" size={13} /> Browse the shop
                    </Link>
                    <Link
                      href="/shop?category=jewelry"
                      className="btn btn-secondary"
                    >
                      <Icon name="arrow" size={12} /> Start with jewelry
                    </Link>
                  </div>
                }
              />
            ) : (
              <>
                <header className="ed-wishlist-toolbar">
                  <div className="ed-wishlist-toolbar-meta">
                    <span
                      className="ed-wishlist-toolbar-num"
                      aria-hidden="true"
                    >
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <div className="ed-wishlist-toolbar-meta-text">
                      <strong>Saved pieces</strong>
                      <span>
                        Private to you. Tap the heart on any card to
                        remove.
                      </span>
                    </div>
                  </div>
                  <div
                    className="ed-wishlist-toolbar-actions"
                    role="toolbar"
                    aria-label="Wishlist actions"
                  >
                    <button
                      type="button"
                      className="ed-wishlist-toolbar-action"
                      onClick={moveAllToBag}
                      aria-label="Move all saved pieces to bag"
                    >
                      <Icon name="bag" size={12} /> Move all to bag
                    </button>
                    <button
                      type="button"
                      className={
                        "ed-wishlist-toolbar-action" +
                        (shareState !== "idle" ? " is-success" : "")
                      }
                      onClick={shareList}
                      aria-live="polite"
                      aria-label="Share wishlist"
                    >
                      <Icon
                        name={
                          shareState === "copied" || shareState === "shared"
                            ? "check"
                            : "arrow"
                        }
                        size={11}
                      />
                      {shareLabel}
                    </button>
                    <button
                      type="button"
                      className="ed-wishlist-toolbar-action is-ghost"
                      onClick={removeAll}
                      aria-label="Remove all saved pieces"
                    >
                      <Icon name="x" size={11} /> Clear all
                    </button>
                  </div>
                </header>

                <ol
                  className="product-grid ed-wishlist-grid"
                  aria-label="Saved pieces"
                >
                  {items.map((entry, idx) => (
                    <li
                      className="ed-wishlist-card"
                      key={entry.product.slug}
                    >
                      <span
                        className="ed-wishlist-card-num"
                        aria-hidden="true"
                      >
                        0{idx + 1}
                      </span>
                      <ProductCard product={entry.product} showWishlist />
                      <span className="ed-wishlist-card-saved">
                        <Icon name="heart" size={10} />{" "}
                        {formatAddedDate(entry.addedAt)}
                      </span>
                      <button
                        type="button"
                        className="ed-wishlist-card-remove"
                        onClick={() => void wishlist.toggle(entry.product.slug, entry.product.id)}
                        aria-label={`Remove ${entry.product.name} from wishlist`}
                      >
                        <Icon name="x" size={11} /> Remove
                      </button>
                    </li>
                  ))}
                </ol>

                <div className="ed-wishlist-foot">
                  <p>
                    <Icon name="shield" size={11} /> Your wishlist is
                    stored locally on this device and is not shared with
                    Rushayat.
                  </p>
                </div>
              </>
            )}

            {items.length === 0 ? (
              <div className="ed-wishlist-stamp" aria-hidden="true">
                <BrandLogo size={120} variant="outline" />
              </div>
            ) : null}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}