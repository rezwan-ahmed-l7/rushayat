"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Icon from "./Icon";

/**
 * Shared storefront footer. Dark, editorial, premium.
 * - Brand block with tagline + socials
 * - Four link columns (Shop / Customer service / Information / Stay in the loop)
 * - Newsletter signup with success state
 * - Bottom bar with copyright + tagline
 */
export default function StorefrontFooter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-shell footer-grid">
        <div className="footer-brand">
          <Link className="brand" href="/">
            Rushayat
            <span className="brand-mark" aria-hidden="true">❧</span>
          </Link>
          <p style={{ marginTop: 14 }}>
            A warm, human-first storefront for jewelry, beauty and
            accessories — crafted for Bangladesh.
            <br />
            Chat before you pay.
          </p>
          <div className="footer-socials" aria-label="Rushayat social links">
            <a href="#" aria-label="Visit Rushayat on Facebook">
              <Icon name="send" size={14} />
            </a>
            <a
              href="https://instagram.com"
              aria-label="Visit Rushayat on Instagram"
              rel="noreferrer"
            >
              <Icon name="instagram" size={14} />
            </a>
            <a href="#" aria-label="Visit Rushayat on TikTok">
              <Icon name="chat" size={14} />
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Shop</h4>
          <Link href="/shop">All products</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
          <Link href="/shop?category=rings">Rings</Link>
          <Link href="/shop?category=earrings">Earrings</Link>
          <Link href="/shop?category=bracelets">Bracelets</Link>
          <Link href="/shop?category=bags">Bags</Link>
        </div>

        <div className="footer-column">
          <h4>Customer service</h4>
          <Link href="/account/orders">Track order</Link>
          <Link href="/chat">Chat with us</Link>
          <Link href="/account/addresses">Saved addresses</Link>
          <Link href="/account">My account</Link>
        </div>

        <div className="footer-column">
          <h4>Information</h4>
          <Link href="/shop">About us</Link>
          <Link href="/shop">Our story</Link>
          <Link href="/shop">Terms &amp; conditions</Link>
          <Link href="/shop">Privacy policy</Link>
        </div>

        <div className="newsletter">
          <h4>Stay in the loop</h4>
          <p>
            Occasional updates on new arrivals, restocks and
            members-only offers. No spam, ever.
          </p>
          {submitted ? (
            <div
              className="notice is-success"
              style={{ marginTop: 8, color: "#d3c8b6" }}
            >
              <Icon name="check" size={14} />
              <div>
                <strong>Thank you</strong>
                <span>We&apos;ll be in touch when something special arrives.</span>
              </div>
            </div>
          ) : (
            <form
              onSubmit={onSubmit}
              className="form"
              aria-label="Newsletter signup"
            >
              <label htmlFor="footer-newsletter-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Your email address"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button className="btn btn-champagne" type="submit">
                Subscribe
                <Icon name="arrow" size={12} />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="site-shell footer-bottom">
        <span>© {new Date().getFullYear()} Rushayat. All rights reserved.</span>
        <span>Designed for a warmer way to shop.</span>
      </div>
    </footer>
  );
}
