"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useCartCount } from "@/hooks/useCartCount";
import { BrandButterfly, BrandMonogram } from "./Brand";
import { readWishlist } from "@/lib/mock/session";

/**
 * Editorial three-row header.
 *
 *   Row 1 — a slim dark announcement strip with a butterfly
 *           flourish on either side.
 *   Row 2 — gold Rushayat wordmark on the left, primary
 *           navigation in serif lowercase across the centre,
 *           search/account/bag cluster on the right.
 *   Row 3 — a subtle row of "Where to begin" sub-links:
 *           Shop all, New in, The edit, Talk to us.
 *
 * On scroll the entire header collapses to a sticky floating
 * bar with a monogram badge on the left and the primary
 * nav reduced to icons.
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
  const [wishlistCount, setWishlistCount] = useState(0);
  const cart = useCartCount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const refresh = () => setWishlistCount(readWishlist().length);
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("rushayat-wishlist-updated", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("rushayat-wishlist-updated", refresh);
    };
  }, []);

  const navItems = [
    { href: "/shop", label: "shop", key: "shop" as const },
    { href: "/chat", label: "talk to us", key: "chat" as const },
    { href: "/account", label: "account", key: "account" as const },
  ];

  const subItems = [
    { href: "/shop", label: "All pieces" },
    { href: "/shop?category=jewelry", label: "Jewelry" },
    { href: "/shop?category=bags", label: "Bags" },
    { href: "/shop?category=beauty", label: "Beauty" },
  ];

  return (
    <>
      {/* Slim announcement strip */}
      <div
        className="announcement-strip"
        role="region"
        aria-label="Site announcements"
      >
        <div className="site-shell announcement-strip-row">
          <span className="announcement-strip-flourish" aria-hidden="true">
            <BrandButterfly size={16} />
          </span>
          <span className="announcement-strip-text">
            New pieces, thoughtful finds
            <span className="announcement-strip-dot" aria-hidden="true">·</span>
            <span className="announcement-strip-extra">Delivery across Bangladesh</span>
            <span className="announcement-strip-dot" aria-hidden="true">·</span>
            Chat before you pay
          </span>
          <span className="announcement-strip-flourish" aria-hidden="true">
            <BrandButterfly size={16} />
          </span>
        </div>
      </div>

      <header
        className={"site-header" + (scrolled ? " is-scrolled" : "")}
        role="banner"
      >
        <div className="site-shell header-shell">
          {/* Row A — wordmark + utilities */}
          <div className="header-row-primary">
            <div className="header-mark-cluster">
              <Link href="/" className="brand brand-lockup" aria-label="Rushayat home">
                <span className="brand-wordmark">
                  <span className="brand-wordmark-r">R</span>
                  <span className="brand-wordmark-rest">ushayat</span>
                </span>
                <img
                  className="brand-logo"
                  src="/brand/rushayat-logo-gold-web.svg"
                  alt=""
                  aria-hidden="true"
                />
              </Link>
              <span className="brand-colophon" aria-hidden="true">
                <span>Made to shine</span>
                <span className="brand-colophon-rule" />
                <span>est. Bangladesh</span>
              </span>
            </div>

            <nav className="header-primary-nav" aria-label="Primary">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    "header-nav-item" +
                    (activeNav === item.key ? " is-active" : "")
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="header-nav-item-num">
                    0{navItems.findIndex((i) => i.key === item.key) + 1}
                  </span>
                  <span className="header-nav-item-label">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="header-utility-cluster">
              <Link
                href="/search"
                className="header-search-pill"
                aria-label="Search the edit"
              >
                <Icon name="search" size={15} />
                <span className="header-search-pill-text">Search the edit</span>
                <span className="header-search-pill-key" aria-hidden="true">⌘K</span>
              </Link>
              <div className="header-icon-stack">
                <Link
                  href="/account/wishlist"
                  className="header-icon-tile"
                  aria-label={`Wishlist (${wishlistCount} items)`}
                >
                  <Icon name="heart" size={17} />
                  <span>
                    Saved
                    {wishlistCount > 0 ? (
                      <span className="header-icon-tile-count" aria-hidden="true">
                        {wishlistCount}
                      </span>
                    ) : null}
                  </span>
                </Link>
                <Link href="/account" className="header-icon-tile" aria-label="Account">
                  <Icon name="user" size={17} />
                  <span>You</span>
                </Link>
                <Link
                  href="/cart"
                  className="header-icon-tile is-emphasis"
                  aria-label={`View your bag (${cart} items)`}
                >
                  <Icon name="bag" size={17} />
                  <span>
                    Bag
                    {cart > 0 ? (
                      <span className="header-icon-tile-count" aria-hidden="true">
                        {cart}
                      </span>
                    ) : null}
                  </span>
                </Link>
              </div>
              <button
                type="button"
                className="header-mobile-toggle"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="storefront-mobile-nav"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <Icon name={menuOpen ? "close" : "menu"} size={20} />
              </button>
            </div>
          </div>

          {/* Row B — sub navigation ribbon */}
          <div className="header-row-secondary" aria-label="Browse by section">
            <span className="header-secondary-tag">Where to begin</span>
            <ul className="header-secondary-list">
              {subItems.map((item, idx) => (
                <li key={item.label}>
                  <Link href={item.href} className="header-secondary-link">
                    <span className="header-secondary-num">
                      0{idx + 1}
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <span className="header-secondary-cta">
              <span className="header-secondary-cta-pulse" aria-hidden="true" />
              <Link href="/chat" className="header-secondary-cta-link">
                Begin with a conversation →
              </Link>
            </span>
          </div>
        </div>

        {/* Mobile drawer */}
        <div
          id="storefront-mobile-nav"
          className={"header-mobile-drawer" + (menuOpen ? " is-open" : "")}
          aria-hidden={!menuOpen}
        >
          <div className="header-mobile-drawer-inner">
            <div className="header-mobile-drawer-mark">
              <BrandMonogram size={48} />
              <span>Rushayat</span>
            </div>
            <form
              className="header-mobile-search"
              method="get"
              action="/search"
              role="search"
              onSubmit={() => setMenuOpen(false)}
            >
              <Icon name="search" size={15} />
              <input
                type="search"
                name="q"
                placeholder="Search the edit"
                aria-label="Search the edit"
              />
            </form>
            <nav className="header-mobile-nav" aria-label="Primary mobile">
              {navItems.map((item, idx) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    "header-mobile-nav-item" +
                    (activeNav === item.key ? " is-active" : "")
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="header-mobile-nav-num">0{idx + 1}</span>
                  <span className="header-mobile-nav-label">{item.label}</span>
                  <span className="header-mobile-nav-arrow" aria-hidden="true">→</span>
                </Link>
              ))}
              <Link
                href="/cart"
                className={
                  "header-mobile-nav-item" +
                  (activeNav === "cart" ? " is-active" : "")
                }
                onClick={() => setMenuOpen(false)}
              >
                <span className="header-mobile-nav-num">04</span>
                <span className="header-mobile-nav-label">
                  Bag
                  {cart > 0 ? (
                    <span className="header-mobile-nav-count" aria-hidden="true">
                      {cart}
                    </span>
                  ) : null}
                </span>
                <span className="header-mobile-nav-arrow" aria-hidden="true">→</span>
              </Link>
            </nav>
            <div className="header-mobile-sub">
              <span className="header-secondary-tag">Browse</span>
              {subItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="header-mobile-sub-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}