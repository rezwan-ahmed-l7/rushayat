"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatBDT, products } from "@/lib/catalog";

type CartLine = { slug:string; quantity:number };

export default function CartPageContent() {
  const [cart,setCart] = useState<CartLine[]>([]);
  const [ready,setReady] = useState(false);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("rushayat-cart") || "[]")); } catch { setCart([]); }
    setReady(true);
  }, []);

  const lines = useMemo(() => cart.map(line => {
    const product = products.find(p=>p.slug===line.slug);
    return product ? {...line, product} : null;
  }).filter(Boolean) as Array<CartLine & {product:(typeof products)[number]}>, [cart]);

  const subtotal = lines.reduce((sum,line)=>sum + line.product.price*line.quantity,0);

  const update = (slug:string, quantity:number) => {
    const next = quantity <= 0 ? cart.filter(line=>line.slug!==slug) : cart.map(line=>line.slug===slug?{...line,quantity}:line);
    setCart(next); localStorage.setItem("rushayat-cart",JSON.stringify(next));
  };

  if (!ready) return <main className="cart-page"><div className="site-shell"><div className="cart-loading">Loading your bag…</div></div></main>;

  return (
    <main className="cart-page">
      <header className="simple-page-header"><div className="site-shell simple-header-inner"><Link href="/" className="simple-logo">Rushayat</Link><nav><Link href="/shop">Shop</Link><Link className="active" href="/cart">Cart</Link></nav></div></header>
      <section className="cart-section"><div className="site-shell">
        <div className="section-heading"><p className="eyebrow">Your selection</p><h1>Your Bag</h1></div>
        {!lines.length ? <div className="cart-empty"><h2>Your bag is empty</h2><p>Discover pieces you love, then continue to chat before you pay.</p><Link className="button button-primary" href="/shop">Continue Shopping</Link></div> :
        <div className="cart-grid"><div className="cart-lines">{lines.map(line=><article className="cart-line" key={line.slug}><img src={line.product.image} alt={line.product.name}/><div className="cart-line-copy"><Link href={"/product/"+line.product.slug}><h2>{line.product.name}</h2></Link><span>৳{formatBDT(line.product.price)} each</span><div className="quantity-control"><button onClick={()=>update(line.slug,line.quantity-1)}>−</button><span>{line.quantity}</span><button onClick={()=>update(line.slug,line.quantity+1)}>+</button></div></div><strong>৳{formatBDT(line.product.price*line.quantity)}</strong></article>)}</div>
          <aside className="cart-summary"><p>Order summary</p><div><span>Product subtotal</span><strong>৳{formatBDT(subtotal)}</strong></div><small>Delivery charge is confirmed based on your delivery location. Final price and availability are revalidated before confirmation.</small><Link href="/checkout" className="button button-primary">Continue to Chat</Link></aside>
        </div>}
      </div></section>
    </main>
  );
}
