"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatBDT } from "@/lib/catalog";
import {
  CART_STORAGE_KEY,
  cartSubtotal,
  readCart,
  resolveCart,
  writeCart,
  type CartLine,
  type ResolvedCartLine,
} from "@/lib/cart";

export default function CartPageContent() {
  const [cart, setCart] = useState<CartLine[]>(() => readCart());

  const lines: ResolvedCartLine[] = useMemo(() => resolveCart(cart), [cart]);
  const subtotal = useMemo(() => cartSubtotal(lines), [lines]);

  const update = (slug: string, quantity: number) => {
    const next = quantity <= 0
      ? cart.filter((line) => line.slug !== slug)
      : cart.map((line) => (line.slug === slug ? { ...line, quantity } : line));
    setCart(next);
    writeCart(next);
  };

  return (
    <main className="cart-page">
      <header className="simple-page-header"><div className="site-shell simple-header-inner"><Link href="/" className="simple-logo">Rushayat</Link><nav><Link href="/shop">Shop</Link><Link href="/chat">Chat</Link><Link className="active" href="/cart">Cart</Link></nav></div></header>
      <section className="cart-section"><div className="site-shell">
        <div className="section-heading"><p className="eyebrow">Your selection</p><h1>Your Bag</h1></div>
        {!lines.length ? (
          <div className="cart-empty">
            <h2>Your bag is empty</h2>
            <p>Discover pieces you love, then continue to chat before you pay.</p>
            <Link className="button button-primary" href="/shop">Continue Shopping</Link>
          </div>
        ) : (
          <div className="cart-grid">
            <div className="cart-lines">
              {lines.map((line) => (
                <article className="cart-line" key={line.slug}>
                  <img src={line.product.image} alt={line.product.name} />
                  <div className="cart-line-copy">
                    <Link href={"/product/" + line.product.slug}>
                      <h2>{line.product.name}</h2>
                    </Link>
                    <span>৳{formatBDT(line.product.price)} each</span>
                    <div className="quantity-control">
                      <button type="button" onClick={() => update(line.slug, line.quantity - 1)}>−</button>
                      <span>{line.quantity}</span>
                      <button type="button" onClick={() => update(line.slug, line.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <strong>৳{formatBDT(line.lineSubtotal)}</strong>
                </article>
              ))}
            </div>
            <aside className="cart-summary">
              <p>Order summary</p>
              <div><span>Product subtotal</span><strong>৳{formatBDT(subtotal)}</strong></div>
              <small>
                Delivery charge is confirmed based on your delivery location. Final price and availability are
                revalidated server-side before confirmation. Storage key: {CART_STORAGE_KEY}
              </small>
              <Link href="/checkout" className="button button-primary">Continue to Checkout</Link>
              <Link href="/chat" className="text-link" style={{ marginTop: 12 }}>Open chat first →</Link>
            </aside>
          </div>
        )}
      </div></section>
    </main>
  );
}
