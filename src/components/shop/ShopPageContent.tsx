"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import type { Product } from "@/lib/catalog";

const fallbackCategories: { name: string; slug: string; image: string }[] = [];


type SortKey =
  | "featured"
  | "loved"
  | "newest"
  | "price-low"
  | "price-high";

const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "loved", label: "Most loved" },
  { value: "newest", label: "Newest" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

const PRICE_PRESETS: ReadonlyArray<{
  label: string;
  min: number;
  max: number;
}> = [
  { label: "Under ৳1,500", min: 0, max: 1_500 },
  { label: "৳1,500 – ৳5,000", min: 1_500, max: 5_000 },
  { label: "৳5,000 – ৳15,000", min: 5_000, max: 15_000 },
  { label: "৳15,000+", min: 15_000, max: Number.POSITIVE_INFINITY },
];

export default function ShopPageContent({
  initialQuery = "",
  initialCategories = fallbackCategories,
  initialProducts = [],
}: {
  initialQuery?: string;
  initialCategories?: { name: string; slug: string; image: string }[];
  initialProducts?: Product[];
}) {
  // The browse/search view reads search params via useSearchParams,
  // which Next.js requires to be wrapped in a Suspense boundary.
  // Keep the UI shell in this component and let the inner component
  // own the URL-driven state.
  return (
    <Suspense fallback={<ShopPageFallback />}>
      <ShopPageContentInner initialQuery={initialQuery} initialCategories={initialCategories} initialProducts={initialProducts} />
    </Suspense>
  );
}

function ShopPageFallback() {
  return (
    <div className="page-shell">
      <StorefrontHeader activeNav="shop" />
      <main>
        <section className="shop-section" aria-busy="true" aria-label="Loading the collection">
          <div className="site-shell">
            <div
              className="cart-skeleton"
              aria-busy="true"
              aria-label="Loading the collection"
            >
              <div className="cart-skeleton-line" />
              <div className="cart-skeleton-card">
                <div className="cart-skeleton-image" />
                <div className="cart-skeleton-meta">
                  <div className="cart-skeleton-bar w-8" />
                  <div className="cart-skeleton-bar w-6" />
                  <div className="cart-skeleton-bar w-4" />
                </div>
              </div>
              <div className="cart-skeleton-card">
                <div className="cart-skeleton-image" />
                <div className="cart-skeleton-meta">
                  <div className="cart-skeleton-bar w-7" />
                  <div className="cart-skeleton-bar w-5" />
                  <div className="cart-skeleton-bar w-3" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}

function ShopPageContentInner({
  initialQuery = "", initialCategories, initialProducts,
}: {
  initialQuery?: string; initialCategories: { name: string; slug: string; image: string }[]; initialProducts: Product[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Single source of truth: the URL ?q=… drives the search.
  const query = searchParams.get("q") ?? initialQuery;
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [pricePreset, setPricePreset] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const categories = initialCategories;
  const products = initialProducts;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const min = priceMin ? Number(priceMin) : 0;
    const max = priceMax ? Number(priceMax) : Number.POSITIVE_INFINITY;
    return products.filter((product) => {
      const matchesCategory =
        category === "all" || product.category === category;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q);
      const matchesPrice = product.price >= min && product.price <= max;
      return matchesCategory && matchesQuery && matchesPrice;
    });
  }, [category, priceMin, priceMax, query]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    switch (sort) {
      case "price-low":
        return copy.sort((a, b) => a.price - b.price);
      case "price-high":
        return copy.sort((a, b) => b.price - a.price);
      case "loved":
        return copy.sort((a, b) => b.loves - a.loves);
      case "newest":
        return copy.sort((a, b) => {
          const ai = products.findIndex((p) => p.slug === a.slug);
          const bi = products.findIndex((p) => p.slug === b.slug);
          return bi - ai;
        });
      default:
        return copy;
    }
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visible = sorted.slice(startIdx, startIdx + pageSize);

  const clearAll = () => {
    setCategory("all");
    setPriceMin("");
    setPriceMax("");
    setPricePreset(null);
    setPage(1);
  };

  /**
   * Commit the typed query into the URL so it's shareable, survives
   * refresh, and the browser back/forward buttons restore it.
   */
  const submitSearch = (next: string) => {
    const trimmed = next.trim();
    setPage(1);
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (trimmed) params.set("q", trimmed);
    else params.delete("q");
    const qs = params.toString();
    const target = `/search${qs ? `?${qs}` : ""}`;
    router.push(target, { scroll: false });
  };

  const clearSearch = () => {
    submitSearch("");
  };

  const applyPreset = (idx: number) => {
    const preset = PRICE_PRESETS[idx];
    setPriceMin(preset.min > 0 ? String(preset.min) : "");
    setPriceMax(
      Number.isFinite(preset.max) ? String(preset.max) : "",
    );
    setPricePreset(idx);
    setPage(1);
  };

  const categoryCount = useMemo(() => {
    const counts: Record<string, number> = { all: products.length };
    for (const c of categories) counts[c.slug] = 0;
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const activeCategory = categories.find((c) => c.slug === category);
  const isSearchContext = Boolean(query);
  const heroLabel = isSearchContext ? "Search" : "The Collection";
  const heroKicker = isSearchContext
    ? `Search / “${query}”`
    : "Browse by category";
  const heroHeading = isSearchContext ? (
    <>Search results for <em>“{query}”</em></>
  ) : (
    <>Shop the <em>collection</em></>
  );
  const heroLede = isSearchContext
    ? `A handful of pieces that match what you searched for. Refine the category or price to narrow things down.`
    : "Jewelry, beauty and accessories selected for your everyday style — each piece curated with warmth and care.";

  const activeFilterCount =
    (priceMin ? 1 : 0) + (priceMax ? 1 : 0) + (category !== "all" ? 1 : 0);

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
                  <span>Collection</span>
                  <strong>{categories.length} categories</strong>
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
              {sorted.length > 0 ? (
                <div className="ed-page-hero-availability">
                  <span className="ed-page-hero-availability-bar" aria-hidden="true" />
                  <span>All pieces in stock now · Chat supported</span>
                </div>
              ) : (
                <div className="ed-page-hero-availability is-empty" aria-live="polite">
                  <span className="ed-page-hero-availability-bar" aria-hidden="true" />
                  <span>No matches in this view — try a different search or category</span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ============================================================
            CATEGORY STRIP — Editorial ribbon of all categories
           ============================================================ */}
        <section className="ed-category-strip" aria-label="Browse by category">
          <div className="site-shell ed-category-strip-row">
            <button
              type="button"
              className={
                "ed-category-strip-tile" +
                (category === "all" ? " is-active" : "")
              }
              onClick={() => {
                setCategory("all");
                setPage(1);
              }}
            >
              <span className="ed-category-strip-num">00</span>
              <span className="ed-category-strip-name">All</span>
              <span className="ed-category-strip-count" aria-hidden="true">
                {categoryCount.all ?? products.length}
              </span>
              <span className="ed-category-strip-arrow" aria-hidden="true">
                →
              </span>
            </button>
            {categories.map((c, idx) => (
              <button
                type="button"
                key={c.slug}
                className={
                  "ed-category-strip-tile" +
                  (category === c.slug ? " is-active" : "")
                }
                onClick={() => {
                  setCategory(c.slug);
                  setPage(1);
                }}
              >
                <span className="ed-category-strip-num">
                  {idx + 1 > 9 ? "09+" : `0${idx + 1}`}
                </span>
                <span className="ed-category-strip-name">{c.name}</span>
                <span className="ed-category-strip-count" aria-hidden="true">
                  {categoryCount[c.slug] ?? 0}
                </span>
                <span className="ed-category-strip-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* ============================================================
            ACTIVE FILTER CHIPS
           ============================================================ */}
        {(activeFilterCount > 0 || query) ? (
          <section
            className="ed-shop-chips"
            aria-label="Active filters"
          >
            <div className="site-shell ed-shop-chips-row">
              <span className="ed-shop-chips-label">Refining by</span>
              <ul className="ed-shop-chips-list" role="list">
                {query ? (
                  <li>
                    <button
                      type="button"
                      className="ed-shop-chip"
                      onClick={clearSearch}
                      aria-label={`Clear search ${query}`}
                    >
                      <Icon name="search" size={10} />
                      <span>“{query}”</span>
                      <Icon name="x" size={10} aria-hidden="true" />
                    </button>
                  </li>
                ) : null}
                {category !== "all" && activeCategory ? (
                  <li>
                    <button
                      type="button"
                      className="ed-shop-chip"
                      onClick={() => {
                        setCategory("all");
                        setPage(1);
                      }}
                      aria-label={`Clear category ${activeCategory.name}`}
                    >
                      <Icon name="check" size={10} />
                      <span>{activeCategory.name}</span>
                      <Icon name="x" size={10} aria-hidden="true" />
                    </button>
                  </li>
                ) : null}
                {pricePreset !== null ? (
                  <li>
                    <button
                      type="button"
                      className="ed-shop-chip"
                      onClick={() => {
                        setPricePreset(null);
                        setPriceMin("");
                        setPriceMax("");
                        setPage(1);
                      }}
                      aria-label="Clear price preset"
                    >
                      <Icon name="info" size={10} />
                      <span>{PRICE_PRESETS[pricePreset].label}</span>
                      <Icon name="x" size={10} aria-hidden="true" />
                    </button>
                  </li>
                ) : null}
                {(priceMin || priceMax) && pricePreset === null ? (
                  <li>
                    <span className="ed-shop-chip is-readonly">
                      <Icon name="info" size={10} />
                      <span>
                        ৳{priceMin || "0"} – ৳{priceMax || "∞"}
                      </span>
                    </span>
                  </li>
                ) : null}
              </ul>
              <button
                type="button"
                className="ed-shop-chips-clear"
                onClick={clearAll}
              >
                Reset all
              </button>
            </div>
          </section>
        ) : null}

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
                  {sorted.length}{" "}
                  <em>
                    {sorted.length === 1 ? "piece" : "pieces"}
                  </em>
                  {isSearchContext ? (
                    <span className="ed-shop-toolbar-suffix">
                      {" "}matching “{query}”
                    </span>
                  ) : null}
                </h2>
              </div>
              <form
                className="ed-shop-search"
                role="search"
                action="/search"
                method="get"
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  submitSearch(String(formData.get("q") ?? ""));
                }}
              >
                <Icon name="search" size={15} aria-hidden="true" />
                {/*
                  `key` resets the input whenever the URL ?q= changes
                  externally (back/forward, header search, refresh)
                  so the field always reflects the committed query
                  without an effect.
                */}
                <input
                  key={query}
                  type="search"
                  name="q"
                  defaultValue={query}
                  placeholder="Search the collection…"
                  aria-label="Search products"
                  autoComplete="off"
                />
                {query ? (
                  <button
                    type="button"
                    className="ed-shop-search-clear"
                    aria-label="Clear search"
                    onClick={clearSearch}
                  >
                    <Icon name="x" size={12} />
                  </button>
                ) : null}
              </form>
              <div className="ed-shop-toolbar-controls">
                <label className="ed-shop-sort" htmlFor="shop-sort">
                  <span className="ed-shop-sort-label">Sort</span>
                  <select
                    id="shop-sort"
                    value={sort}
                    onChange={(e) =>
                      setSort(e.target.value as SortKey)
                    }
                    aria-label="Sort products"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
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
                  <Icon
                    name={filtersOpen ? "chevron" : "plus"}
                    size={11}
                  />
                  <span>
                    {filtersOpen
                      ? "Hide filters"
                      : `Refine${activeFilterCount ? ` · ${activeFilterCount}` : ""}`}
                  </span>
                </button>
              </div>
            </header>

            <div
              className={
                "ed-shop-refine" + (filtersOpen ? " is-open" : "")
              }
              aria-hidden={!filtersOpen}
            >
              <div className="ed-shop-refine-inner">
                <div className="ed-shop-refine-group">
                  <span className="ed-shop-refine-label">
                    Price presets
                  </span>
                  <ul className="ed-shop-refine-presets" role="list">
                    {PRICE_PRESETS.map((preset, idx) => (
                      <li key={preset.label}>
                        <button
                          type="button"
                          className={
                            "ed-shop-refine-preset" +
                            (pricePreset === idx ? " is-active" : "")
                          }
                          onClick={() => applyPreset(idx)}
                          aria-pressed={pricePreset === idx}
                        >
                          {preset.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="ed-shop-refine-group">
                  <span className="ed-shop-refine-label">
                    Custom range
                  </span>
                  <div className="ed-shop-refine-fields">
                    <label className="ed-shop-price-input">
                      <span>Min ৳</span>
                      <input
                        inputMode="numeric"
                        value={priceMin}
                        onChange={(e) => {
                          setPriceMin(e.target.value.replace(/[^0-9]/g, ""));
                          setPricePreset(null);
                          setPage(1);
                        }}
                        placeholder="0"
                        aria-label="Minimum price"
                      />
                    </label>
                    <span
                      className="ed-shop-refine-divider"
                      aria-hidden="true"
                    >
                      —
                    </span>
                    <label className="ed-shop-price-input">
                      <span>Max ৳</span>
                      <input
                        inputMode="numeric"
                        value={priceMax}
                        onChange={(e) => {
                          setPriceMax(e.target.value.replace(/[^0-9]/g, ""));
                          setPricePreset(null);
                          setPage(1);
                        }}
                        placeholder="Any"
                        aria-label="Maximum price"
                      />
                    </label>
                  </div>
                </div>
                {(priceMin || priceMax || query || activeFilterCount > 0) ? (
                  <button
                    type="button"
                    className="ed-shop-clear"
                    onClick={clearAll}
                  >
                    <Icon name="close" size={11} /> Reset all
                  </button>
                ) : null}
              </div>
            </div>

            {sorted.length ? (
              <>
                <ol
                  className="product-grid"
                  aria-label={
                    isSearchContext
                      ? `Search results for ${query}`
                      : "Products"
                  }
                >
                  {visible.map((product, idx) => (
                    <li key={product.slug}>
                      <ProductCard
                        product={product}
                        showWishlist
                        index={startIdx + idx}
                      />
                    </li>
                  ))}
                </ol>

                {totalPages > 1 ? (
                  <nav
                    className="ed-shop-pagination"
                    aria-label="Pagination"
                  >
                    <button
                      type="button"
                      className="ed-shop-pagination-step"
                      onClick={() => setPage(Math.max(1, safePage - 1))}
                      disabled={safePage <= 1}
                      aria-label="Previous page"
                    >
                      <Icon name="arrow" size={11} /> Prev
                    </button>
                    <ul className="ed-shop-pagination-list" role="list">
                      {(() => {
                        // Windowed pagination: collapse to 1 … n-1 n n+1 … total when many pages
                        const PAGE_WINDOW = 7;
                        if (totalPages <= PAGE_WINDOW) {
                          return Array.from(
                            { length: totalPages },
                            (_, i) => i + 1,
                          ).map((n) => (
                            <li key={n}>
                              <button
                                type="button"
                                className={
                                  "ed-shop-pagination-num" +
                                  (n === safePage ? " is-active" : "")
                                }
                                onClick={() => setPage(n)}
                                aria-current={
                                  n === safePage ? "page" : undefined
                                }
                                aria-label={`Page ${n}`}
                              >
                                {String(n).padStart(2, "0")}
                              </button>
                            </li>
                          ));
                        }
                        const items: Array<
                          | { kind: "page"; n: number }
                          | { kind: "ellipsis"; key: string }
                        > = [];
                        const push = (n: number) =>
                          items.push({ kind: "page", n });
                        push(1);
                        if (safePage > 3) items.push({ kind: "ellipsis", key: "l" });
                        for (
                          let n = Math.max(2, safePage - 1);
                          n <= Math.min(totalPages - 1, safePage + 1);
                          n++
                        ) {
                          push(n);
                        }
                        if (safePage < totalPages - 2)
                          items.push({ kind: "ellipsis", key: "r" });
                        push(totalPages);
                        return items.map((item) =>
                          item.kind === "ellipsis" ? (
                            <li
                              key={`e-${item.key}`}
                              aria-hidden="true"
                              className="ed-shop-pagination-ellipsis"
                            >
                              …
                            </li>
                          ) : (
                            <li key={item.n}>
                              <button
                                type="button"
                                className={
                                  "ed-shop-pagination-num" +
                                  (item.n === safePage ? " is-active" : "")
                                }
                                onClick={() => setPage(item.n)}
                                aria-current={
                                  item.n === safePage ? "page" : undefined
                                }
                                aria-label={`Page ${item.n}`}
                              >
                                {String(item.n).padStart(2, "0")}
                              </button>
                            </li>
                          ),
                        );
                      })()}
                    </ul>
                    <button
                      type="button"
                      className="ed-shop-pagination-step"
                      onClick={() =>
                        setPage(Math.min(totalPages, safePage + 1))
                      }
                      disabled={safePage >= totalPages}
                      aria-label="Next page"
                    >
                      Next <Icon name="arrow" size={11} />
                    </button>
                    <span className="ed-shop-pagination-meta">
                      Page {safePage} of {totalPages}
                    </span>
                  </nav>
                ) : null}
              </>
            ) : (
              <EmptyState
                icon="search"
                title="No pieces found"
                description="Try a different search term, category, or price range."
                action={
                  <div className="ed-shop-empty-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={clearAll}
                    >
                      <Icon name="close" size={12} /> Clear filters
                    </button>
                    <Link href="/shop" className="btn btn-secondary">
                      <Icon name="arrow" size={12} /> Browse all
                    </Link>
                  </div>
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