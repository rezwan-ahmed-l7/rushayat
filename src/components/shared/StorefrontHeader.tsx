"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useCartCount } from "@/hooks/useCartCount";
import { BrandLogo, BrandMonogram } from "./Brand";
import { readWishlist } from "@/lib/client-storage/wishlist";
import { STORAGE_KEYS } from "@/lib/store/keys";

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
}: {
  activeNav?: "shop" | "cart" | "account" | "chat" | "checkout" | "home";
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
    window.addEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORAGE_KEYS.wishlistUpdatedEvent, refresh);
    };
  }, []);

  const navItems = [
    { href: "/", label: "Home", key: "home" as const },
    { href: "/shop", label: "Shop", key: "shop" as const },
    { href: "/shop?category=jewelry", label: "Collections", key: "collections" as const },
    { href: "/search?sort=newest", label: "New Arrivals", key: "new" as const },
    { href: "/chat", label: "Contact", key: "chat" as const },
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
          <span className="announcement-strip-text">
            <span className="announcement-strip-pulse" aria-hidden="true" />
            Free delivery on orders over ৳2,500 · Chat before you pay · Curated in Bangladesh
          </span>
        </div>
      </div>

      <header
        className={"site-header" + (scrolled ? " is-scrolled" : "")}
        role="banner"
      >
        <div className="site-shell header-shell">
          {/* Row A — wordmark + primary nav + utilities */}
          <div className="header-row-primary">
            <Link href="/" className="brand brand-lockup" aria-label="Rushayat home">
              <span className="brand-wordmark">
                <span className="brand-wordmark-r">R</span>
                <span className="brand-wordmark-rest">ushayat</span>
              </span>
              <span className="brand-mark-badge" aria-hidden="true">
                <BrandLogo size={36} />
              </span>
            </Link>

            <nav className="header-primary-nav" aria-label="Primary">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    "header-nav-item" +
                    (activeNav === item.key ||
                      (activeNav === "shop" && item.key === "shop") ||
                      (activeNav === "chat" && item.key === "chat")
                      ? " is-active"
                      : "")
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <span className="header-nav-item-label">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="header-utility-cluster">
              <form
                className="header-search-pill"
                role="search"
                action="/search"
                method="get"
              >
                <Icon name="search" size={14} aria-hidden="true" />
                <input
                  type="search"
                  name="q"
                  className="header-search-pill-text"
                  placeholder="Search the edit…"
                  aria-label="Search the edit"
                  autoComplete="off"
                />
                <span className="header-search-pill-key" aria-hidden="true">
                  ⌘K
                </span>
              </form>
              <Link
                href="/account"
                className="header-icon-circle"
                aria-label="Account"
              >
                <Icon name="user" size={16} />
              </Link>
              <Link
                href="/account/wishlist"
                className="header-icon-circle"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Icon name="heart" size={16} />
                {wishlistCount > 0 ? (
                  <span className="header-icon-circle-count" aria-hidden="true">
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>
              <Link
                href="/cart"
                className="header-icon-circle is-emphasis"
                aria-label={`View your bag (${cart} items)`}
              >
                <Icon name="bag" size={16} />
                {cart > 0 ? (
                  <span className="header-icon-circle-count" aria-hidden="true">
                    {cart}
                  </span>
                ) : null}
              </Link>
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
              <Icon name="search" size={15} aria-hidden="true" />
              <input
                type="search"
                name="q"
                placeholder="Search the edit"
                aria-label="Search the edit"
                autoComplete="off"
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