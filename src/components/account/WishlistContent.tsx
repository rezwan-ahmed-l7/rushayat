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
  ChapterMark,
  BackToLink,
} from "@/components/shared/Brand";
import Icon from "@/components/shared/Icon";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { formatBDT, products } from "@/lib/catalog";
import { writeWishlist } from "@/lib/mock/session";
import { readCart, writeCart } from "@/lib/cart";

export default function WishlistContent() {
  const hydrated = useHasMounted();
  const wishlist = useWishlist();
  const [shareState, setShareState] = useState<
    "idle" | "copied" | "unsupported"
  >("idle");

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
          (entry): entry is { product: (typeof products)[number]; addedAt: string } =>
            Boolean(entry),
        ),
    [wishlist.items],
  );

  const totalValue = items.reduce((sum, item) => sum + item.product.price, 0);

  const removeAll = () => {
    if (items.length === 0) return;
    writeWishlist([]);
    window.dispatchEvent(new Event("rushayat-wishlist-updated"));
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
    window.dispatchEvent(new Event("rushayat-cart-updated"));
  };

  const shareList = async () => {
    if (items.length === 0) return;
    const lines = items.map(
      (entry, idx) => `${idx + 1}. ${entry.product.name} — ৳${formatBDT(entry.product.price)}`,
    );
    const text =
      `My Rushayat wishlist\n\n` +
      lines.join("\n") +
      `\n\nBrowse the collection: ${typeof window !== "undefined" ? window.location.origin : "rushayat"}/shop`;
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        typeof navigator.canShare === "function"
      ) {
        await navigator.share({
          title: "My Rushayat wishlist",
          text,
          url: typeof window !== "undefined" ? `${window.location.origin}/shop` : "/shop",
        });
        setShareState("copied");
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
    window.setTimeout(() => setShareState("idle"), 2200);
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

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="account" />
      <main>
        <section className="ed-wishlist-hero" aria-labelledby="wishlist-heading">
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
              <p className="ed-wishlist-hero-count">
                <span className="ed-wishlist-hero-count-num">
                  {String(items.length).padStart(2, "0")}
                </span>{" "}
                saved piece{items.length === 1 ? "" : "s"}
                {items.length > 0 ? (
                  <>
                    {" "}
                    · <strong>৳{formatBDT(totalValue)}</strong> total
                  </>
                ) : null}
              </p>
            </div>
            <div className="ed-wishlist-hero-title">
              <h1 id="wishlist-heading">
                <em>Wishlist.</em>
              </h1>
              <p className="ed-wishlist-hero-meta-row">
                A small archive of pieces you&apos;d like to come back to.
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
                  <Link href="/shop" className="btn btn-primary">
                    <Icon name="bag" size={13} /> Browse the shop
                  </Link>
                }
              />
            ) : (
              <>
                <header className="ed-wishlist-toolbar">
                  <div className="ed-wishlist-toolbar-meta">
                    <span className="ed-wishlist-toolbar-num">
                      {String(items.length).padStart(2, "0")}
                    </span>
                    <div className="ed-wishlist-toolbar-meta-text">
                      <strong>Saved pieces</strong>
                      <span>
                        Private to you. Tap the paperclip on any card to
                        remove.
                      </span>
                    </div>
                  </div>
                  <div className="ed-wishlist-toolbar-actions">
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
                      className="ed-wishlist-toolbar-action"
                      onClick={shareList}
                      aria-live="polite"
                      aria-label="Share wishlist"
                    >
                      <Icon name="arrow" size={11} />
                      {shareState === "copied"
                        ? "Copied"
                        : shareState === "unsupported"
                          ? "Copy unsupported"
                          : "Share list"}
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

                <div className="product-grid" aria-label="Saved pieces">
                  {items.map((entry) => (
                    <div key={entry.product.slug} className="ed-wishlist-card">
                      <ProductCard
                        product={entry.product}
                        showWishlist
                      />
                      <button
                        type="button"
                        className="ed-wishlist-card-remove"
                        onClick={() => wishlist.toggle(entry.product.slug)}
                        aria-label={`Remove ${entry.product.name} from wishlist`}
                      >
                        <Icon name="x" size={11} /> Remove
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}