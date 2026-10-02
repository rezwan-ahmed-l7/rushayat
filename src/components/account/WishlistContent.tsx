"use client";

import Link from "next/link";
import { useMemo } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { LoadingState, EmptyState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import { useWishlist } from "@/hooks/useWishlist";
import { useHasMounted } from "@/hooks/useHasMounted";
import { products } from "@/lib/catalog";

export default function WishlistContent() {
  const hydrated = useHasMounted();
  const wishlist = useWishlist();

  const items = useMemo(
    () =>
      wishlist.items
        .map((entry) => products.find((p) => p.slug === entry.slug))
        .filter((p): p is (typeof products)[number] => Boolean(p)),
    [wishlist.items],
  );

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
        <section className="page-section">
          <div className="site-shell">
            <Link href="/account" className="back-link">
              <Icon
                name="arrow"
                size={12}
                style={{ transform: "rotate(180deg)" }}
              />{" "}
              Back to account
            </Link>
            <section className="account-hero" style={{ padding: "12px 0" }}>
              <p className="eyebrow">Your private list</p>
              <h1>
                <span className="text-italic">Wishlist</span>
              </h1>
              <p>
                Pieces you save stay private to you. They are different
                from Love reactions — Loves are public, wishlist items are
                not.
              </p>
            </section>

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
              <div className="product-grid" aria-label="Saved pieces">
                {items.map((product) => (
                  <ProductCard
                    key={product.slug}
                    product={product}
                    showWishlist
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}