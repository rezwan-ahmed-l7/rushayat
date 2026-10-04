"use client";

import Link from "next/link";
import Icon from "./Icon";
import { BrandMonogram } from "./Brand";

/**
 * Editorial footer composition.
 *
 *  - A compact dark band with a brand panel (italic gold
 *    wordmark, description, social circles) plus three
 *    simple link columns (Shop, Customer Care, Information).
 *  - A baseline row holding the year + a small monogram
 *    signature on the right.
 */
export default function StorefrontFooter() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-shell footer-grid">
        <div className="footer-brand-panel">
          <Link href="/" className="footer-wordmark" aria-label="Rushayat home">
            <span className="footer-wordmark-r">R</span>
            <span className="footer-wordmark-rest">ushayat</span>
          </Link>
          <p>
            Jewelry, beauty and accessories curated in Bangladesh. Discover
            slowly, ask freely, and shop your way — one conversation at a
            time.
          </p>
          <div className="footer-socials" aria-label="Rushayat social links">
            <a href="https://instagram.com" aria-label="Instagram" rel="noreferrer" className="footer-social-circle">
              <Icon name="instagram" size={14} />
            </a>
            <a href="#" aria-label="Facebook" className="footer-social-circle">
              <Icon name="facebook" size={14} />
            </a>
            <a href="/chat" aria-label="Chat" className="footer-social-circle">
              <Icon name="chat" size={14} />
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Shop</h4>
          <Link href="/shop">All Pieces</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
          <Link href="/shop?category=rings">Rings</Link>
          <Link href="/shop?category=earrings">Earrings</Link>
          <Link href="/shop?category=bags">Bags</Link>
          <Link href="/shop?category=beauty">Beauty</Link>
        </div>

        <div className="footer-column">
          <h4>Customer Care</h4>
          <Link href="/chat">Chat With Us</Link>
          <Link href="/account/orders">Order History</Link>
          <Link href="/account/addresses">Addresses</Link>
          <Link href="/account">My Account</Link>
          <Link href="/account/wishlist">Wishlist</Link>
        </div>

        <div className="footer-column">
          <h4>Information</h4>
          <Link href="/chat">About Rushayat</Link>
          <Link href="/chat">Shipping &amp; Delivery</Link>
          <Link href="/chat">Returns &amp; Exchanges</Link>
          <Link href="/chat">Privacy Policy</Link>
          <Link href="/chat">Terms of Service</Link>
        </div>
      </div>

      <div className="site-shell footer-bottom">
        <div className="footer-bottom-left">
          <span>© {new Date().getFullYear()} Rushayat — All rights reserved.</span>
        </div>
        <div className="footer-bottom-right" aria-hidden="true">
          <BrandMonogram size={32} withRing={false} />
          <span>Made to Shine</span>
        </div>
      </div>
    </footer>
  );
}