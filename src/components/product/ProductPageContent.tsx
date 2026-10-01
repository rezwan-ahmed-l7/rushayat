"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBDT, getProduct, products } from "@/lib/catalog";

export default function ProductPageContent({ slug }: { slug: string }) {
  const product = getProduct(slug);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return <main className="not-found-page"><div><p className="eyebrow">Rushayat</p><h1>Piece not found</h1><p>We could not find that product.</p><Link className="button button-primary" href="/shop">Back to Shop</Link></div></main>;

  const addToCart = () => {
    const raw = localStorage.getItem("rushayat-cart");
    const cart: Array<{slug:string;quantity:number}> = raw ? JSON.parse(raw) : [];
    const existing = cart.find(item=>item.slug===product.slug);
    if (existing) existing.quantity += quantity; else cart.push({slug:product.slug,quantity});
    localStorage.setItem("rushayat-cart", JSON.stringify(cart));
    setAdded(true);
  };

  const related = products.filter(item => item.slug !== product.slug && item.category === product.category).slice(0,4);

  return (
    <main>
      <header className="simple-page-header"><div className="site-shell simple-header-inner"><Link href="/" className="simple-logo">Rushayat</Link><nav><Link href="/shop">Shop</Link><Link href="/account">Account</Link><Link href="/cart">Cart</Link></nav></div></header>
      <section className="product-detail-section">
        <div className="site-shell product-detail-grid">
          <div className="product-detail-image"><img src={product.image} alt={product.name}/></div>
          <div className="product-detail-copy">
            <Link href={"/shop?category="+product.category} className="detail-category">{product.category}</Link>
            <h1>{product.name}</h1>
            <div className="detail-love">♡ {product.loves} loves</div>
            <div className="detail-price">{product.oldPrice ? <del>৳{formatBDT(product.oldPrice)}</del> : null}<strong>৳{formatBDT(product.price)}</strong></div>
            <p className="detail-description">{product.description}</p>
            <div className="detail-notice"><strong>Chat before you pay</strong><span>Confirm availability, price and your order with Rushayat before payment.</span></div>
            <div className="quantity-control"><button onClick={()=>setQuantity(Math.max(1,quantity-1))}>−</button><span>{quantity}</span><button onClick={()=>setQuantity(quantity+1)}>+</button></div>
            <button className="button button-primary detail-add" onClick={addToCart}>{added ? "Added to Bag" : "Add to Bag"}</button>
            <Link className="detail-chat-link" href="/chat">Continue to Chat →</Link>
            <div className="detail-points">{product.details.map(detail=><div key={detail}>✓ <span>{detail}</span></div>)}</div>
          </div>
        </div>
      </section>
      {related.length ? <section className="related-section"><div className="site-shell"><div className="section-heading"><p className="eyebrow">You may also like</p><h2>Related pieces</h2></div><div className="shop-product-grid">{related.map(item=><Link key={item.slug} href={"/product/"+item.slug} className="shop-product-card"><div className="shop-product-image-wrap"><img src={item.image} alt={item.name} className="shop-product-image"/></div><div className="shop-product-info"><h2>{item.name}</h2><strong>৳{formatBDT(item.price)}</strong></div></Link>)}</div></div></section> : null}
    </main>
  );
}
