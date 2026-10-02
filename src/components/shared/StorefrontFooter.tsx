import Link from "next/link";
import Icon from "./Icon";

export default function StorefrontFooter() {
  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="site-shell footer-grid">
        <div className="footer-brand">
          <Link href="/" className="footer-logo" aria-label="Rushayat home">
            <img src="/brand/rushayat-logo-butterfly.svg" alt="Rushayat" />
          </Link>
          <p>
            Jewelry, beauty and accessories selected with a little more care.
            Browse at your pace, ask us anything, and chat before you pay.
          </p>
          <Link href="/chat" className="footer-chat-link">
            <span>Need help choosing?</span>
            <strong>Chat with Rushayat <Icon name="arrow" size={12} /></strong>
          </Link>
        </div>

        <div className="footer-column">
          <h4>Shop</h4>
          <Link href="/shop">All products</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
          <Link href="/shop?category=beauty">Beauty</Link>
          <Link href="/shop?category=bags">Bags</Link>
          <Link href="/shop?category=accessories">Accessories</Link>
        </div>

        <div className="footer-column">
          <h4>Customer</h4>
          <Link href="/account">My account</Link>
          <Link href="/account/orders">My orders</Link>
          <Link href="/account/addresses">Saved addresses</Link>
          <Link href="/chat">Chat with us</Link>
        </div>

        <div className="footer-column">
          <h4>Orders</h4>
          <span>Payment</span>
          <small>bKash or COD, depending on delivery area.</small>
          <span>Delivery</span>
          <small>Delivery is handled through our courier partner.</small>
          <span>Before you pay</span>
          <small>Confirm your order with us in chat.</small>
        </div>

        <div className="footer-note">
          <div className="footer-note-mark">
            <img src="/brand/butterfly.svg" alt="" aria-hidden="true" />
          </div>
          <p>Keep it personal.</p>
          <strong>Real products. Real people. Real conversation.</strong>
        </div>
      </div>

      <div className="site-shell footer-bottom">
        <span>© {new Date().getFullYear()} Rushayat. All rights reserved.</span>
        <span>Jewelry · Beauty · Accessories</span>
      </div>
    </footer>
  );
}
