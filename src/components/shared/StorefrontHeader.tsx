"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "./Icon";
import { useCartCount } from "@/hooks/useCartCount";

/**
 * Reusable storefront header used by every customer page
 * outside the homepage. Keeps brand, primary navigation,
 * account, search and cart link consistent across pages.
 *
 * Includes accessible mobile navigation, a count badge on the
 * bag link, and keyboard-friendly focus rings.
 */
export default function StorefrontHeader({
  activeNav,
}: {
  activeNav?: "shop" | "cart" | "account" | "chat" | "checkout" | "home";
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useCartCount();

  return (
    <header className="simple-page-header" role="banner">
      <div className="site-shell simple-header-inner">
        <Link href="/" className="simple-logo" aria-label="Rushayat home">
          Rushayat
        </Link>
        <nav
          id="storefront-navigation"
          className={"primary-nav" + (menuOpen ? " mobile-open" : "")}
          aria-label="Primary"
        >
          <Link
            href="/shop"
            className={activeNav === "shop" ? "active" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Shop
          </Link>
          <Link
            href="/chat"
            className={activeNav === "chat" ? "active" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Chat
          </Link>
          <Link
            href="/cart"
            className={activeNav === "cart" ? "active" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Cart
          </Link>
          <Link
            href="/account"
            className={activeNav === "account" ? "active" : undefined}
            onClick={() => setMenuOpen(false)}
          >
            Account
          </Link>
        </nav>
        <div className="simple-header-tools">
          <Link className="simple-bag" href="/cart" aria-label={`View your bag (${cart} items)`}>
            <Icon name="bag" size={18} />
            <span className="visually-hidden">Cart</span>
            {cart > 0 ? <span className="bag-badge" aria-hidden="true">{cart}</span> : null}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="storefront-navigation"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}