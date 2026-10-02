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
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {showAnnouncement ? (
        <div className="announcement" role="region" aria-label="Site announcements">
          <div className="site-shell announcement-row">
            <span>Thoughtfully selected · Made for everyday moments</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span>Chat before you pay</span>
            <span className="announcement-dot" aria-hidden="true" />
            <span>Delivery across Bangladesh</span>
          </div>
        </div>
      ) : null}

      <header className={"site-header" + (scrolled ? " scrolled" : "")}>
        <div className="site-shell header-row">
          <Link href="/" className="brand brand-image" aria-label="Rushayat home" onClick={closeMenu}>
            <img
              src="/brand/rushayat-logo-butterfly.svg"
              alt="Rushayat"
              className="brand-logo"
            />
          </Link>

          <nav
            id="storefront-navigation"
            className={"primary-nav" + (menuOpen ? " mobile-open" : "")}
            aria-label="Primary navigation"
          >
            <Link href="/shop" className={activeNav === "shop" ? "active" : undefined} onClick={closeMenu}>
              Shop
            </Link>
            <Link href="/chat" className={activeNav === "chat" ? "active" : undefined} onClick={closeMenu}>
              Chat
            </Link>
            <Link href="/account" className={activeNav === "account" ? "active" : undefined} onClick={closeMenu}>
              Account
            </Link>
          </nav>

          <div className="header-tools">
            <Link href="/search" className="icon-button" aria-label="Search Rushayat">
              <Icon name="search" size={18} />
            </Link>
            <Link href="/account" className="icon-button" aria-label="Your account">
              <Icon name="user" size={18} />
            </Link>
            <Link
              href="/cart"
              className="icon-button bag-button"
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
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Icon name={menuOpen ? "close" : "menu"} size={19} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
