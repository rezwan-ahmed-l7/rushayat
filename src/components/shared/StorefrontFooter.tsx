import Link from "next/link";
import Icon from "./Icon";

/**
 * Shared storefront footer. The same footer is used on every
 * customer-facing page so the design language stays consistent
 * and brand identity is reinforced.
 */
export default function StorefrontFooter() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-shell footer-grid">
        <div className="footer-brand">
          <Link className="brand footer-logo" href="/">
            <span className="brand-name">Rushayat</span>
            <span className="brand-mark" aria-hidden="true">❧</span>
            <span className="brand-tagline">FASHION · BEAUTY · ACCESSORIES</span>
          </Link>
          <p>
            Your one-stop destination for jewelry, beauty &amp; accessories.
            <br />
            We chat before you pay.
          </p>
          <div className="footer-socials" aria-label="Rushayat social links">
            <a href="#" aria-label="Visit Rushayat on Facebook">f</a>
            <a
              href="https://instagram.com"
              aria-label="Visit Rushayat on Instagram"
              rel="noreferrer"
            >
              <Icon name="instagram" size={14} />
            </a>
            <a href="#" aria-label="Visit Rushayat on TikTok">♪</a>
          </div>
        </div>
        <div className="footer-column">
          <h3>Shop</h3>
          <Link href="/shop">All products</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
          <Link href="/shop?category=rings">Rings</Link>
          <Link href="/shop?category=earrings">Earrings</Link>
          <Link href="/shop?category=bracelets">Bracelets</Link>
          <Link href="/shop?category=bags">Bags</Link>
        </div>
        <div className="footer-column">
          <h3>Customer service</h3>
          <Link href="/account/orders">Track order</Link>
          <Link href="/chat">Chat with us</Link>
          <Link href="/account/addresses">Saved addresses</Link>
        </div>
        <div className="footer-column">
          <h3>Information</h3>
          <Link href="/shop">About us</Link>
          <Link href="/shop">Our story</Link>
          <Link href="/shop">Terms &amp; conditions</Link>
          <Link href="/shop">Privacy policy</Link>
        </div>
        <div className="newsletter">
          <h3>Stay in the loop</h3>
          <p>Occasional updates on new arrivals and special offers.</p>
          <form
            onSubmit={(event) => event.preventDefault()}
            aria-label="Newsletter signup"
          >
            <label htmlFor="footer-newsletter-email" className="visually-hidden">
              Email address
            </label>
            <input
              id="footer-newsletter-email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
            />
            <button className="button button-primary" type="submit">
              Subscribe
            </button>
          </form>
        </div>
      </div>
      <div className="site-shell footer-bottom">
        <span>© {new Date().getFullYear()} Rushayat. All rights reserved.</span>
        <span>Designed for a warmer way to shop.</span>
      </div>
    </footer>
  );
}