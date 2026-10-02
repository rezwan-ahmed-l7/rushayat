"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Icon from "./Icon";
import { BrandButterfly, BrandFlower, BrandMonogram } from "./Brand";

/**
 * Editorial footer composition.
 *
 *  - A dark "manifesto" hero with a giant italic display quote
 *    and a butterfly mark.
 *  - A four-column grid: brand panel, explore, customer,
 *    newsletter.
 *  - A long baseline rule with social icons, copyright,
 *    and a small monogram signature.
 */
export default function StorefrontFooter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="site-footer" aria-label="Site footer">
      {/* Manifesto / signature band */}
      <div className="footer-manifesto" aria-hidden="false">
        <div className="footer-manifesto-flower">
          <BrandFlower variant="watermark" size={620} />
        </div>
        <div className="site-shell footer-manifesto-inner">
          <p className="footer-manifesto-eyebrow">A note from Rushayat</p>
          <p className="footer-manifesto-quote">
            <span aria-hidden="true">“</span>
            Discover slowly, choose intentionally, and let every piece
            <span className="footer-manifesto-italic"> feel like you.</span>
            <span aria-hidden="true">”</span>
          </p>
          <p className="footer-manifesto-signature">
            <BrandButterfly size={28} />
            <span>— Rushayat, made to shine</span>
          </p>
        </div>
      </div>

      <div className="site-shell footer-grid">
        <div className="footer-brand-panel">
          <div className="footer-logo-wrap">
            <Link href="/" aria-label="Rushayat home">
              <img
                src="/brand/rushayat-logo-gold-web.svg"
                className="footer-logo"
                alt="Rushayat"
              />
            </Link>
            <BrandMonogram size={64} withRing className="footer-monogram" />
          </div>
          <p>
            Jewelry, beauty and little things chosen with intention.
            Discover slowly, ask freely, and shop your way — one
            conversation at a time.
          </p>
          <Link className="footer-chat-link" href="/chat">
            <span>Need a little help?</span>
            <strong>
              Talk to Rushayat <Icon name="arrow" size={12} />
            </strong>
          </Link>
        </div>

        <div className="footer-column">
          <h4>
            <span className="footer-col-rule" aria-hidden="true" /> Explore
          </h4>
          <Link href="/shop">All pieces</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
          <Link href="/shop?category=bags">Bags</Link>
          <Link href="/shop?category=beauty">Beauty</Link>
          <Link href="/shop?category=accessories">Accessories</Link>
        </div>

        <div className="footer-column">
          <h4>
            <span className="footer-col-rule" aria-hidden="true" /> Customer
          </h4>
          <Link href="/chat">Chat with us</Link>
          <Link href="/account/orders">Order history</Link>
          <Link href="/account/addresses">Addresses</Link>
          <Link href="/account">Account</Link>
        </div>

        <div className="footer-newsletter">
          <p className="footer-kicker">A letter from Rushayat</p>
          <h3>Keep the good things close.</h3>
          <p>
            Occasional notes about new arrivals and special pieces. Quiet,
            considered, and never noisy.
          </p>
          {submitted ? (
            <div className="footer-success">
              <Icon name="check" size={14} />
              <span>You&apos;re on the list.</span>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="footer-newsletter-form">
              <label htmlFor="footer-newsletter-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Your email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button className="btn btn-champagne" type="submit">
                Join <Icon name="arrow" size={12} />
              </button>
            </form>
          )}
          <div className="footer-trust-row">
            <span>Handpicked in Bangladesh</span>
            <span aria-hidden="true">·</span>
            <span>Direct bKash payment</span>
            <span aria-hidden="true">·</span>
            <span>Tracked delivery</span>
          </div>
        </div>
      </div>

      <div className="site-shell footer-bottom">
        <div className="footer-bottom-left">
          <span>© {new Date().getFullYear()} Rushayat</span>
          <span className="footer-bottom-divider" aria-hidden="true" />
          <span>Made for a warmer way to shop.</span>
        </div>
        <div className="footer-socials" aria-label="Rushayat social links">
          <a href="#" aria-label="Facebook">
            <Icon name="send" size={13} />
          </a>
          <a href="https://instagram.com" aria-label="Instagram" rel="noreferrer">
            <Icon name="instagram" size={13} />
          </a>
          <a href="#" aria-label="Chat">
            <Icon name="chat" size={13} />
          </a>
        </div>
        <div className="footer-bottom-right" aria-hidden="true">
          <BrandMonogram size={28} withRing={false} />
          <span>R/01</span>
        </div>
      </div>
    </footer>
  );
}