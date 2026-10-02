"use client";

import { useMemo, useState } from "react";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { EmptyState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import { categories, products } from "@/lib/catalog";

export default function ShopPageContent() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = priceMin ? Number(priceMin) : 0;
    const max = priceMax ? Number(priceMax) : Infinity;
    const filtered = products.filter((product) => {
      const matchesCategory = category === "all" || product.category === category;
      const matchesQuery = !q || product.name.toLowerCase().includes(q);
      const matchesPrice = product.price >= min && product.price <= max;
      return matchesCategory && matchesQuery && matchesPrice;
    });
    return [...filtered].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "loved") return b.loves - a.loves;
      if (sort === "newest") return 0;
      return 0;
    });
  }, [category, query, sort, priceMin, priceMax]);

  return (
    <>
      <StorefrontHeader activeNav="shop" />
      <main>
        <section className="shop-hero">
          <div className="site-shell">
            <p className="eyebrow">Discover Rushayat</p>
            <h1>Shop the collection</h1>
            <p>Jewelry, beauty &amp; accessories selected for your everyday style.</p>
          </div>
        </section>
        <section className="shop-section">
          <div className="site-shell">
            <div className="shop-toolbar">
              <label className="shop-search">
                <span>Search</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products…"
                  aria-label="Search products"
                />
              </label>
              <label>
                <span>Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All products</option>
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Sort</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="loved">Most loved</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to high</option>
                </select>
              </label>
            </div>
            <div
              className="shop-category-row"
              role="tablist"
              aria-label="Quick category filter"
            >
              <button
                role="tab"
                aria-selected={category === "all"}
                className={category === "all" ? "active" : ""}
                onClick={() => setCategory("all")}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  role="tab"
                  aria-selected={category === c.slug}
                  className={category === c.slug ? "active" : ""}
                  onClick={() => setCategory(c.slug)}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                gap: 10,
                alignItems: "flex-end",
                margin: "16px 0 6px",
                flexWrap: "wrap",
              }}
            >
              <label className="field" style={{ minWidth: 130 }}>
                <span>Min price (৳)</span>
                <input
                  inputMode="numeric"
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="0"
                  aria-label="Minimum price"
                />
              </label>
              <label className="field" style={{ minWidth: 130 }}>
                <span>Max price (৳)</span>
                <input
                  inputMode="numeric"
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="Any"
                  aria-label="Maximum price"
                />
              </label>
              {(priceMin || priceMax) ? (
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    setPriceMin("");
                    setPriceMax("");
                  }}
                >
                  Clear price
                </button>
              ) : null}
            </div>
            <p className="result-count" aria-live="polite">
              {visible.length} {visible.length === 1 ? "product" : "products"}
            </p>
            {visible.length ? (
              <div className="shop-product-grid">
                {visible.map((product) => (
                  <ProductCard key={product.slug} product={product} showWishlist />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="search"
                title="No pieces found"
                description="Try a different search term, category, or price range."
                action={
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => {
                      setQuery("");
                      setCategory("all");
                      setPriceMin("");
                      setPriceMax("");
                    }}
                  >
                    <Icon name="close" size={12} /> Clear filters
                  </button>
                }
              />
            )}
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </>
  );
}