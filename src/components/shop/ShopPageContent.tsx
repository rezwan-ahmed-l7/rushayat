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

  const clearAll = () => {
    setQuery("");
    setCategory("all");
    setPriceMin("");
    setPriceMax("");
  };

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="shop" />
      <main>
        <section className="page-hero" aria-labelledby="shop-heading">
          <div className="page-hero-bg" aria-hidden="true" />
          <div className="site-shell page-hero-inner">
            <p className="eyebrow">Discover Rushayat</p>
            <h1 id="shop-heading">
              Shop the <span className="text-italic">collection</span>
            </h1>
            <p>
              Jewelry, beauty and accessories selected for your everyday
              style — each piece curated with warmth and care.
            </p>
            <div className="meta-row">
              <span className="badge">{products.length} pieces</span>
              <span className="badge badge-success">In stock now</span>
              <span className="badge badge-tonal">Free chat support</span>
            </div>
          </div>
        </section>

        <section className="shop-section">
          <div className="site-shell">
            <div className="shop-toolbar">
              <div className="shop-toolbar-row">
                <label className="field field-search">
                  <span className="field-label">Search</span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products…"
                    aria-label="Search products"
                    className="search-input input"
                  />
                </label>
                <label className="field field-sort">
                  <span className="field-label">Sort by</span>
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort products"
                    className="input"
                  >
                    <option value="featured">Featured</option>
                    <option value="loved">Most loved</option>
                    <option value="newest">Newest</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                  </select>
                </label>
              </div>
              <div className="shop-chip-row" role="tablist" aria-label="Quick category filter">
                <button
                  role="tab"
                  aria-selected={category === "all"}
                  className={"shop-chip" + (category === "all" ? " is-active" : "")}
                  onClick={() => setCategory("all")}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    role="tab"
                    aria-selected={category === c.slug}
                    className={"shop-chip" + (category === c.slug ? " is-active" : "")}
                    onClick={() => setCategory(c.slug)}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
              <div className="shop-filter-bar">
                <label className="field" style={{ flex: "0 1 140px" }}>
                  <span className="field-label">Min price (৳)</span>
                  <input
                    inputMode="numeric"
                    value={priceMin}
                    onChange={(e) => setPriceMin(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="0"
                    aria-label="Minimum price"
                    className="input"
                  />
                </label>
                <label className="field" style={{ flex: "0 1 140px" }}>
                  <span className="field-label">Max price (৳)</span>
                  <input
                    inputMode="numeric"
                    value={priceMax}
                    onChange={(e) => setPriceMax(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="Any"
                    aria-label="Maximum price"
                    className="input"
                  />
                </label>
                {(priceMin || priceMax) ? (
                  <button
                    type="button"
                    className="btn btn-ghost clear-btn"
                    onClick={() => {
                      setPriceMin("");
                      setPriceMax("");
                    }}
                  >
                    <Icon name="close" size={11} /> Clear price
                  </button>
                ) : null}
              </div>
            </div>

            <p className="shop-result-count" aria-live="polite">
              <strong>{visible.length}</strong>{" "}
              {visible.length === 1 ? "piece" : "pieces"} found
            </p>

            {visible.length ? (
              <div className="product-grid">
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
                    className="btn btn-primary"
                    onClick={clearAll}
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
    </div>
  );
}