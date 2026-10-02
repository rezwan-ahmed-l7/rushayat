"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import { useCartCount } from "@/hooks/useCartCount";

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
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/shop", label: "Shop", key: "shop" as const },
    { href: "/chat", label: "Talk to us", key: "chat" as const },
    { href: "/account", label: "Account", key: "account" as const },
  ];

  return (
    <>
      {showAnnouncement ? (
        <div className="announcement" role="region" aria-label="Site announcements">
          <div className="site-shell announcement-row">
            <span>New pieces, thoughtful finds</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span className="announcement-extra">Delivery across Bangladesh</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span>Chat before you pay</span>
          </div>
        </div>
      ) : null}

      <header className={"site-header" + (scrolled ? " scrolled" : "")} role="banner">
        <div className="site-shell header-row">
          <Link href="/" className="brand brand-lockup" aria-label="Rushayat home">
            <img className="brand-logo" src="/brand/rushayat-logo-transparent.svg" alt="Rushayat" />
          </Link>

          <nav
            id="storefront-navigation"
            className={"primary-nav" + (menuOpen ? " mobile-open" : "")}
            aria-label="Primary"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={activeNav === item.key ? "active" : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/cart"
              className={activeNav === "cart" ? "active nav-bag-link" : "nav-bag-link"}
              onClick={() => setMenuOpen(false)}
            >
              Bag{cart > 0 ? <span>{cart}</span> : null}
            </Link>
          </nav>

          <div className="header-tools">
            <Link href="/shop" className="header-search-link" aria-label="Browse products">
              <Icon name="search" size={18} />
              <span>Search</span>
            </Link>
            <Link href="/account" className="icon-button" aria-label="Account">
              <Icon name="user" size={18} />
            </Link>
            <Link
              href="/cart"
              className="icon-button header-bag-button"
              aria-label={`View your bag (${cart} items)`}
            >
              <Icon name="bag" size={18} />
              {cart > 0 ? <span className="bag-count" aria-hidden="true">{cart}</span> : null}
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
