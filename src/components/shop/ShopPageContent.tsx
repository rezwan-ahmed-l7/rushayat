"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { EmptyState } from "@/components/shared/States";
import Icon from "@/components/shared/Icon";
import {
  BrandButterfly,
  BrandFlower,
  ChapterMark,
} from "@/components/shared/Brand";
import { categories, products } from "@/lib/catalog";

export default function ShopPageContent({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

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
  }, [category, sort, priceMin, priceMax, query]);

  const clearAll = () => {
    setQuery("");
    setCategory("all");
    setPriceMin("");
    setPriceMax("");
  };

  const activeCategory = categories.find((c) => c.slug === category);
  const isSearchContext = Boolean(initialQuery);
  const heroLabel = isSearchContext ? "Search" : "The Collection";
  const heroKicker = isSearchContext ? `Search / “${initialQuery}”` : "Browse by category";
  const heroHeading = isSearchContext ? (
    <>Search results for <em>“{initialQuery}”</em></>
  ) : (
    <>Shop the <em>collection</em></>
  );
  const heroLede = isSearchContext
    ? `A handful of pieces that match what you searched for. Refine the category or price to narrow things down.`
    : "Jewelry, beauty and accessories selected for your everyday style — each piece curated with warmth and care.";

  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="shop" />
      <main>
        {/* ============================================================
            SHOP / SEARCH — Editorial page hero
           ============================================================ */}
        <section className="ed-page-hero" aria-labelledby="shop-heading">
          <div className="ed-page-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={620} />
          </div>
          <div className="ed-page-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={120} />
          </div>
          <div className="site-shell ed-page-hero-grid">
            <div className="ed-page-hero-meta">
              <ChapterMark number="01" label={heroLabel} />
              <p className="ed-page-hero-meta-text">{heroKicker}</p>
              <ul className="ed-page-hero-meta-stats">
                <li>
                  <span>Volume</span>
                  <strong>One</strong>
                </li>
                <li>
                  <span>Pieces</span>
                  <strong>{products.length}</strong>
                </li>
                <li>
                  <span>Now</span>
                  <strong>In stock</strong>
                </li>
              </ul>
            </div>
            <div className="ed-page-hero-copy">
              <h1 id="shop-heading">{heroHeading}</h1>
              <p>{heroLede}</p>
              <div className="ed-page-hero-availability">
                <span className="ed-page-hero-availability-bar" aria-hidden="true" />
                <span>All pieces in stock now · Chat supported</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CATEGORY STRIP — Editorial ribbon of all categories
           ============================================================ */}
        <section className="ed-category-strip" aria-label="Browse by category">
          <div className="site-shell ed-category-strip-row">
            <Link
              href="/shop"
              className={"ed-category-strip-tile" + (category === "all" ? " is-active" : "")}
              onClick={(event) => {
                event.preventDefault();
                setCategory("all");
              }}
            >
              <span className="ed-category-strip-num">00</span>
              <span className="ed-category-strip-name">All</span>
              <span className="ed-category-strip-arrow" aria-hidden="true">→</span>
            </Link>
            {categories.map((c, idx) => (
              <Link
                key={c.slug}
                href={`/shop?category=${encodeURIComponent(c.slug)}`}
                className={
                  "ed-category-strip-tile" +
                  (category === c.slug ? " is-active" : "")
                }
                onClick={(event) => {
                  event.preventDefault();
                  setCategory(c.slug);
                }}
              >
                <span className="ed-category-strip-num">
                  0{idx + 1}
                </span>
                <span className="ed-category-strip-name">{c.name}</span>
                <span className="ed-category-strip-arrow" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ============================================================
            FILTERS + GRID
           ============================================================ */}
        <section className="shop-section">
          <div className="site-shell">
            <header className="ed-shop-toolbar">
              <div className="ed-shop-toolbar-intro">
                <p className="ed-shop-toolbar-eyebrow">
                  {activeCategory ? activeCategory.name : "All categories"}
                </p>
                <h2 className="ed-shop-toolbar-title">
                  {visible.length}{" "}
                  <em>{visible.length === 1 ? "piece" : "pieces"}</em>
                </h2>
              </div>
              <label className="ed-shop-search">
                <Icon name="search" size={15} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search the collection…"
                  aria-label="Search products"
                />
                {query ? (
                  <button
                    type="button"
                    className="ed-shop-search-clear"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                  >
                    <Icon name="x" size={12} />
                  </button>
                ) : null}
              </label>
              <div className="ed-shop-toolbar-controls">
                <label className="ed-shop-sort">
                  <span className="ed-shop-sort-label">Sort</span>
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
                <button
                  type="button"
                  className={
                    "ed-shop-filters-toggle" +
                    (filtersOpen ? " is-open" : "")
                  }
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <Icon name="chevron" size={12} />
                  <span>{filtersOpen ? "Hide filters" : "Refine"}</span>
                </button>
              </div>
            </header>

            <div
              className={
                "ed-shop-refine" + (filtersOpen ? " is-open" : "")
              }
            >
              <div className="ed-shop-refine-group">
                <span className="ed-shop-refine-label">Price range</span>
                <div className="ed-shop-refine-fields">
                  <label className="ed-shop-price-input">
                    <span>Min ৳</span>
                    <input
                      inputMode="numeric"
                      value={priceMin}
                      onChange={(e) =>
                        setPriceMin(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      placeholder="0"
                      aria-label="Minimum price"
                    />
                  </label>
                  <span className="ed-shop-refine-divider" aria-hidden="true">
                    —
                  </span>
                  <label className="ed-shop-price-input">
                    <span>Max ৳</span>
                    <input
                      inputMode="numeric"
                      value={priceMax}
                      onChange={(e) =>
                        setPriceMax(e.target.value.replace(/[^0-9]/g, ""))
                      }
                      placeholder="Any"
                      aria-label="Maximum price"
                    />
                  </label>
                </div>
              </div>
              {(priceMin || priceMax || query) ? (
                <button
                  type="button"
                  className="ed-shop-clear"
                  onClick={clearAll}
                >
                  <Icon name="close" size={11} /> Reset all
                </button>
              ) : null}
            </div>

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