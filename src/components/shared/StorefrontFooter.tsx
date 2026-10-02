"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import Icon from "./Icon";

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
      <div className="footer-orbit" aria-hidden="true">
        <img src="/brand/rushayat-flower-right.svg" alt="" />
      </div>

      <div className="site-shell footer-intro">
        <div className="footer-brand-panel">
          <div className="footer-logo-wrap">
            <Link href="/" aria-label="Rushayat home">
              <img src="/brand/rushayat-logo-transparent.svg" className="footer-logo" alt="Rushayat" />
            </Link>
            <img
              src="/brand/rushayat-butterfly-favicon.svg"
              className="footer-butterfly"
              alt=""
              aria-hidden="true"
            />
          </div>
          <p>
            Jewelry, beauty and little things chosen with intention.
            Discover slowly, ask freely, and shop your way.
          </p>
          <Link className="footer-chat-link" href="/chat">
            <span>Need a little help?</span>
            <strong>Talk to Rushayat <Icon name="arrow" size={12} /></strong>
          </Link>
        </div>

        <div className="footer-links-grid">
          <div className="footer-column">
            <h4>Explore</h4>
            <Link href="/shop">All pieces</Link>
            <Link href="/shop?category=jewelry">Jewelry</Link>
            <Link href="/shop?category=makeup">Beauty</Link>
            <Link href="/shop?category=bags">Bags</Link>
          </div>
          <div className="footer-column">
            <h4>Customer</h4>
            <Link href="/chat">Chat with us</Link>
            <Link href="/account/orders">Order history</Link>
            <Link href="/account/addresses">Addresses</Link>
            <Link href="/account">Account</Link>
          </div>
          <div className="footer-column">
            <h4>Rushayat</h4>
            <Link href="/">Our story</Link>
            <Link href="/shop">Collections</Link>
            <Link href="/shop">Terms</Link>
            <Link href="/shop">Privacy</Link>
          </div>
        </div>

        <div className="footer-newsletter">
          <p className="footer-kicker">A note from Rushayat</p>
          <h3>Keep the good things close.</h3>
          <p>Occasional notes about new arrivals and special pieces. Nothing noisy.</p>
          {submitted ? (
            <div className="footer-success">
              <Icon name="check" size={14} />
              <span>You&apos;re on the list.</span>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="footer-newsletter-form">
              <label htmlFor="footer-newsletter-email" className="visually-hidden">Email address</label>
              <input
                id="footer-newsletter-email"
                type="email"
                placeholder="Email address"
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
        </div>
      </div>

      <div className="site-shell footer-bottom">
        <span>© {new Date().getFullYear()} Rushayat</span>
        <span>Made for a warmer way to shop.</span>
        <div className="footer-socials" aria-label="Rushayat social links">
          <a href="#" aria-label="Facebook"><Icon name="send" size={13} /></a>
          <a href="https://instagram.com" aria-label="Instagram" rel="noreferrer"><Icon name="instagram" size={13} /></a>
          <a href="#" aria-label="Chat"><Icon name="chat" size={13} /></a>
        </div>
      </div>
    </footer>
  );
}
