"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useCartCount } from "@/hooks/useCartCount";

/**
 * Reusable storefront header used by every customer page.
 * Premium sticky navigation with:
 *   - announcement strip (optional)
 *   - brand mark + tagline
 *   - primary nav with animated underline
 *   - search / wishlist / bag icon-buttons with cart badge
 *   - mobile drawer with hamburger toggle
 *
 * The same header is shared between home and account so the
 * design feels unified. The home page used to embed its own
 * header markup; it now reuses this component.
 */
export default function StorefrontHeader({
  activeNav,
  showAnnouncement = false,
}: {
  activeNav?: "shop" | "cart" | "account" | "chat" | "checkout" | "home";
  showAnnouncement?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const cart = useCartCount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {showAnnouncement ? (
        <div className="announcement" role="region" aria-label="Site announcements">
          <div className="site-shell announcement-row">
            <span>Crafted in Bangladesh · Delivered with warmth</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span className="announcement-extra">Delivery across Bangladesh</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span>Chat before you pay</span>
          </div>
        </div>
      ) : null}
      <header
        className={"site-header" + (scrolled ? " scrolled" : "")}
        role="banner"
      >
        <div className="site-shell header-row">
          <Link href="/" className="brand" aria-label="Rushayat home">
            <span className="brand-wordmark">Rushayat</span>
            <img
              className="brand-butterfly"
              src="/design/rushayat-butterfly-favicon.svg"
              alt=""
              aria-hidden="true"
            />
            <span className="brand-tagline">small things, beautifully chosen</span>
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
          <div className="header-tools">
            <Link
              href="/account"
              className="icon-button"
              aria-label="Account"
            >
              <Icon name="user" size={18} />
            </Link>
            <Link
              href="/cart"
              className="icon-button"
              aria-label={`View your bag (${cart} items)`}
            >
              <Icon name="bag" size={18} />
              {cart > 0 ? (
                <span className="bag-count" aria-hidden="true">
                  {cart}
                </span>
              ) : null}
            </Link>
            <button
              type="button"
              className="menu-toggle icon-button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="storefront-navigation"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name={menuOpen ? "close" : "menu"} size={20} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
