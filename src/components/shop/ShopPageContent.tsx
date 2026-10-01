"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { categories, formatBDT, products } from "@/lib/catalog";

function ProductCard({ product }: { product: (typeof products)[number] }) {
  const [loved, setLoved] = useState(false);
  return (
    <article className="shop-product-card">
      <Link href={"/product/" + product.slug} className="shop-product-image-wrap">
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
        <img src={product.image} alt={product.name} className="shop-product-image" />
      </Link>
      <div className="shop-product-info">
        <div>
          <Link href={"/product/" + product.slug}><h2>{product.name}</h2></Link>
          <div className="shop-product-price">{product.oldPrice ? <del>৳{formatBDT(product.oldPrice)}</del> : null}<strong>৳{formatBDT(product.price)}</strong></div>
        </div>
        <button type="button" className={"shop-love" + (loved ? " loved" : "")} onClick={() => setLoved(!loved)} aria-label={loved ? "Remove love" : "Love " + product.name}>♡ {product.loves + (loved ? 1 : 0)}</button>
      </div>
    </article>
  );
}

export default function ShopPageContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesQuery = product.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesCategory && matchesQuery;
    });
    return [...filtered].sort((a,b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "loved") return b.loves - a.loves;
      return 0;
    });
  }, [category, query, sort]);

  return (
    <main>
      <header className="simple-page-header">
        <div className="site-shell simple-header-inner">
          <Link href="/" className="simple-logo">Rushayat</Link>
          <nav><Link href="/">Home</Link><Link className="active" href="/shop">Shop</Link><Link href="/cart">Cart</Link></nav>
          <Link className="simple-cart" href="/cart">Bag</Link>
        </div>
      </header>
      <section className="shop-hero">
        <div className="site-shell">
          <p className="eyebrow">Discover Rushayat</p>
          <h1>Shop the collection</h1>
          <p>Jewelry, beauty & accessories selected for your everyday style.</p>
        </div>
      </section>
      <section className="shop-section">
        <div className="site-shell">
          <div className="shop-toolbar">
            <label className="shop-search"><span>Search</span><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search products..." /></label>
            <label><span>Category</span><select value={category} onChange={(e)=>setCategory(e.target.value)}><option value="all">All products</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
            <label><span>Sort</span><select value={sort} onChange={(e)=>setSort(e.target.value)}><option value="featured">Featured</option><option value="loved">Most loved</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
          </div>
          <div className="shop-category-row">
            <button className={category==="all"?"active":""} onClick={()=>setCategory("all")}>All</button>
            {categories.map(c=><button key={c.slug} className={category===c.slug?"active":""} onClick={()=>setCategory(c.slug)}>{c.name}</button>)}
          </div>
          <p className="result-count">{visible.length} products</p>
          {visible.length ? <div className="shop-product-grid">{visible.map(product=><ProductCard key={product.slug} product={product}/>)}</div> : <div className="shop-empty"><h2>No pieces found</h2><p>Try another search or category.</p><button onClick={()=>{setQuery("");setCategory("all")}}>Clear filters</button></div>}
        </div>
      </section>
    </main>
  );
}
