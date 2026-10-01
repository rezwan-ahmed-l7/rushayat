"use client";

import Link from "next/link";

/**
 * Reusable storefront header used by every customer page
 * outside the homepage. Keeps brand, primary navigation
 * and cart link consistent across pages.
 *
 * The cart count is intentionally an inline element so that
 * pages do not have to coordinate state.
 */
export default function StorefrontHeader({
  activeNav,
  cartCount,
}: {
  activeNav?: "shop" | "cart" | "account" | "chat" | "checkout";
  cartCount?: number;
}) {
  return (
    <header className="simple-page-header">
      <div className="site-shell simple-header-inner">
        <Link href="/" className="simple-logo">Rushayat</Link>
        <nav>
          <Link href="/shop" className={activeNav === "shop" ? "active" : undefined}>Shop</Link>
          <Link href="/chat" className={activeNav === "chat" ? "active" : undefined}>Chat</Link>
          <Link href="/cart" className={activeNav === "cart" ? "active" : undefined}>Cart</Link>
          <Link href="/account" className={activeNav === "account" ? "active" : undefined}>Account</Link>
        </nav>
        <Link className="simple-cart" href="/cart" aria-label="View your bag">
          Bag{cartCount !== undefined && cartCount > 0 ? ` (${cartCount})` : ""}
        </Link>
      </div>
    </header>
  );
}