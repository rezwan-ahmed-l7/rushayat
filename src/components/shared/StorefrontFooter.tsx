"use client";

import Link from "next/link";
import Icon from "./Icon";
import { BrandMonogram } from "./Brand";
import { getSocialLinks } from "@/lib/social/links";

/**
 * Editorial footer composition.
 *
 *  - A compact dark band with a brand panel (italic gold
 *    wordmark, description, social circles) plus three
 *    simple link columns (Shop, Customer Care, Information).
 *  - A baseline row holding the year + a small monogram
 *    signature on the right.
 *
 * Social icons (Facebook, Instagram, WhatsApp) render
 * structurally so the layout is in place. Their destinations
 * come from `src/lib/social/links.ts` — which currently
 * returns `null` for every social because no verified
 * Rushayat social identity has been provided yet. When
 * verified destinations land (admin-settings phase), the
 * same module will return non-null values and the icons
 * become real anchor links automatically. Until then the
 * icons render as muted, non-clickable affordances and a
 * tooltip explains the deferred state.
 */
export default function StorefrontFooter() {
  const social = getSocialLinks();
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
            {/* Facebook */}
            {social.facebook ? (
              <a
                href={social.facebook}
                aria-label="Rushayat on Facebook"
                rel="noreferrer"
                target="_blank"
                className="footer-social-circle"
              >
                <Icon name="facebook" size={14} />
              </a>
            ) : (
              <span
                className="footer-social-circle footer-social-circle--deferred"
                aria-label="Rushayat on Facebook (destination not yet configured)"
                title="Facebook destination not yet configured"
                role="img"
              >
                <Icon name="facebook" size={14} />
              </span>
            )}

            {/* Instagram */}
            {social.instagram ? (
              <a
                href={social.instagram}
                aria-label="Rushayat on Instagram"
                rel="noreferrer"
                target="_blank"
                className="footer-social-circle"
              >
                <Icon name="instagram" size={14} />
              </a>
            ) : (
              <span
                className="footer-social-circle footer-social-circle--deferred"
                aria-label="Rushayat on Instagram (destination not yet configured)"
                title="Instagram destination not yet configured"
                role="img"
              >
                <Icon name="instagram" size={14} />
              </span>
            )}

            {/* WhatsApp */}
            {social.whatsapp ? (
              <a
                href={social.whatsapp}
                aria-label="Chat with Rushayat on WhatsApp"
                rel="noreferrer"
                target="_blank"
                className="footer-social-circle"
              >
                <Icon name="whatsapp" size={14} />
              </a>
            ) : (
              <span
                className="footer-social-circle footer-social-circle--deferred"
                aria-label="Rushayat on WhatsApp (destination not yet configured)"
                title="WhatsApp destination not yet configured"
                role="img"
              >
                <Icon name="whatsapp" size={14} />
              </span>
            )}

            {/* In-store chat is always available and verified. */}
            <Link
              href="/chat"
              aria-label="Chat with Rushayat"
              className="footer-social-circle"
            >
              <Icon name="chat" size={14} />
            </Link>
          </div>
        </div>

        <nav className="footer-column" aria-label="Shop">
          <h4>Shop</h4>
          <ul className="footer-column-list">
            <li><Link href="/shop">All Pieces</Link></li>
            <li><Link href="/shop?category=jewelry">Jewelry</Link></li>
            <li><Link href="/shop?category=rings">Rings</Link></li>
            <li><Link href="/shop?category=earrings">Earrings</Link></li>
            <li><Link href="/shop?category=bags">Bags</Link></li>
            <li><Link href="/shop?category=beauty">Beauty</Link></li>
          </ul>
        </nav>

        <nav className="footer-column" aria-label="Customer care">
          <h4>Customer Care</h4>
          <ul className="footer-column-list">
            <li><Link href="/chat">Chat With Us</Link></li>
            <li><Link href="/account/orders">Order History</Link></li>
            <li><Link href="/account/addresses">Addresses</Link></li>
            <li><Link href="/account">My Account</Link></li>
            <li><Link href="/account/wishlist">Wishlist</Link></li>
          </ul>
        </nav>

        <nav className="footer-column" aria-label="Information">
          <h4>Information</h4>
          <ul className="footer-column-list">
            <li>
              <Link href="/chat" aria-label="Talk to Rushayat about the brand">
                About Rushayat
              </Link>
            </li>
            <li>
              <Link href="/chat" aria-label="Ask about shipping and delivery">
                Shipping &amp; Delivery
              </Link>
            </li>
            <li>
              <Link href="/chat" aria-label="Ask about privacy and terms">
                Privacy &amp; Terms
              </Link>
            </li>
          </ul>
        </nav>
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