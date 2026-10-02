"use client";

import Link from "next/link";
import Icon from "@/components/shared/Icon";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { categories as catalogCategories, products } from "@/lib/catalog";
import type { Product } from "@/lib/catalog";

// Curated homepage subset — single source of truth lives in
// `@/lib/catalog`.
const FEATURED_SLUGS = [
  "heart-locket-necklace",
  "crystal-stud-earrings",
  "dainty-rose-ring",
  "pearl-bracelet",
  "elegant-hand-bag",
] as const;

const featuredProducts: Product[] = FEATURED_SLUGS.map(
  (slug) => products.find((product) => product.slug === slug)!,
);

// Pick the first 4 categories for the tile grid; the 1st is
// the featured one (larger), the rest are regular.
const categoryTiles = catalogCategories.slice(0, 5);
const socialImages = catalogCategories.slice(0, 8);

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=90";
const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=88";

export default function HomePageContent() {
  return (
    <>
      <StorefrontHeader activeNav="home" showAnnouncement />
      <main>
        {/* HERO — premium composition */}
        <section className="hero hero-redesign" aria-labelledby="hero-heading">
          <img
            className="hero-flower-watermark"
            src="/brand/rushayat-flower-right.svg"
            alt=""
            aria-hidden="true"
          />
          <div className="site-shell hero-grid">
            <div className="hero-copy rise-in">
              <span className="hero-eyebrow">Designed for you,</span>
              <h1 id="hero-heading" className="hero-title">
                Made to <span className="accent">Shine</span>
              </h1>
              <p className="hero-lede lede">
                A warm, human-first storefront for jewelry, beauty and
                accessories — crafted for Bangladesh. Chat with us before
                you pay, bargain kindly, and we will hand-pack your order
                with care.
              </p>
              <div className="hero-actions">
                <Link className="btn btn-primary" href="/shop">
                  Shop the collection
                  <Icon name="arrow" size={12} />
                </Link>
                <Link className="btn btn-secondary" href="/chat">
                  <Icon name="chat" size={13} />
                  Chat with us
                </Link>
              </div>
              <div className="hero-credentials">
                <div className="item">
                  <span className="item-icon" aria-hidden="true">
                    <Icon name="shield" size={16} />
                  </span>
                  <div>
                    <strong>Handpicked</strong>
                    <span>Each piece curated by our small team</span>
                  </div>
                </div>
                <div className="item">
                  <span className="item-icon" aria-hidden="true">
                    <Icon name="chat" size={16} />
                  </span>
                  <div>
                    <strong>Chat before you pay</strong>
                    <span>Ask, bargain, confirm in real time</span>
                  </div>
                </div>
                <div className="item">
                  <span className="item-icon" aria-hidden="true">
                    <Icon name="truck" size={16} />
                  </span>
                  <div>
                    <strong>Trusted delivery</strong>
                    <span>CarryBee across all 64 districts</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-visual rise-in" style={{ animationDelay: "120ms" }}>
              <img
                src={HERO_IMAGE}
                alt="A styled jewelry arrangement on warm cream fabric"
              />
              <div className="hero-badge">
                <div className="hero-badge-eyebrow">Now in stock</div>
                <div className="hero-badge-title">Heart Locket Necklace</div>
                <div className="hero-badge-meta">Hand-finished · 18k gold-plated</div>
              </div>
              <div className="hero-decor" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* CATEGORIES — featured tile + supporting tiles */}
        <section className="categories-section section" aria-labelledby="categories-heading">
          <div className="site-shell">
            <div className="categories-intro">
              <p className="eyebrow">Shop by category</p>
              <h2 id="categories-heading" className="h2">
                Find your <span className="text-italic">favourite</span>
              </h2>
              <p>
                Browse our carefully curated collection, designed for the
                moments that make a day feel a little more yours.
              </p>
            </div>
            <div className="categories-grid">
              {categoryTiles.map((category, idx) => (
                <Link
                  href={`/shop?category=${encodeURIComponent(category.name.toLowerCase())}`}
                  className={
                    "category-tile" + (idx === 0 ? " category-tile-featured" : "")
                  }
                  key={category.name}
                >
                  <div className="category-tile-visual">
                    <img src={category.image} alt="" loading="lazy" />
                  </div>
                  <div className="category-tile-meta">
                    <span className="category-tile-name">{category.name}</span>
                    <span className="category-tile-arrow" aria-hidden="true">
                      <Icon name="arrow" size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* VALUE STRIP — 4 trust points */}
        <section className="value-strip" aria-label="Why shop with Rushayat">
          <div className="site-shell value-strip-grid">
            <div className="value-strip-item">
              <Icon name="chat" size={20} />
              <div>
                <strong>Chat before you pay</strong>
                <span>Ask, bargain, confirm in real time</span>
              </div>
            </div>
            <div className="value-strip-item">
              <Icon name="truck" size={20} />
              <div>
                <strong>Flexible delivery</strong>
                <span>Inside Dhaka, across Bangladesh</span>
              </div>
            </div>
            <div className="value-strip-item">
              <Icon name="shield" size={20} />
              <div>
                <strong>Manual payment check</strong>
                <span>Every bKash proof is reviewed</span>
              </div>
            </div>
            <div className="value-strip-item">
              <Icon name="heart" size={20} />
              <div>
                <strong>Made for you</strong>
                <span>Save favourites, get gentle nudges</span>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED — handpicked products */}
        <section className="featured-section section" aria-labelledby="featured-heading">
          <div className="site-shell">
            <div className="featured-head">
              <div className="featured-text">
                <p className="eyebrow">Handpicked just for you</p>
                <h2 id="featured-heading">
                  A few <span className="text-italic">favourites</span>
                </h2>
                <p>
                  Pieces our community has been quietly loving this month.
                  Limited stock, made to be treasured.
                </p>
              </div>
              <div className="actions">
                <Link className="btn btn-secondary" href="/shop">
                  See all products
                  <Icon name="arrow" size={12} />
                </Link>
              </div>
            </div>
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>

        {/* EDITORIAL — story / discovery */}
        <section className="editorial section" aria-labelledby="editorial-heading">
          <div className="site-shell editorial-grid">
            <div className="editorial-visual">
              <img src={EDITORIAL_IMAGE} alt="Woman wearing elegant jewelry" loading="lazy" />
            </div>
            <div className="editorial-copy">
              <p className="eyebrow">Our story</p>
              <h2 id="editorial-heading">
                A warmer way to <span className="text-italic">shop</span>
              </h2>
              <p>
                Rushayat is a small team that believes beautiful things
                deserve patient conversation. Chat with us about sizes,
                materials, or to negotiate a fair price — we&apos;ll never
                rush you.
              </p>
              <ul className="editorial-points">
                <li>
                  <Icon name="check" size={14} />
                  <div>
                    <strong>Honest pricing</strong>
                    <span>No hidden markups, fair seasonal prices.</span>
                  </div>
                </li>
                <li>
                  <Icon name="check" size={14} />
                  <div>
                    <strong>Hand-packed with care</strong>
                    <span>Each order is checked and wrapped by a person.</span>
                  </div>
                </li>
                <li>
                  <Icon name="check" size={14} />
                  <div>
                    <strong>Real people, real chat</strong>
                    <span>No bots — you&apos;ll talk to a small team that cares.</span>
                  </div>
                </li>
              </ul>
              <Link className="btn btn-primary" href="/chat">
                Start a conversation
                <Icon name="arrow" size={12} />
              </Link>
            </div>
          </div>
        </section>

        {/* SOCIAL — Instagram strip */}
        <section className="value-strip" aria-labelledby="social-heading" style={{ borderTop: 0 }}>
          <div className="site-shell" style={{ padding: "40px 0 56px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                marginBottom: 20,
                flexWrap: "wrap",
              }}
            >
              <div>
                <p className="eyebrow">Follow Rushayat</p>
                <h3 className="h3" style={{ marginTop: 4 }} id="social-heading">
                  @rushayat_official
                </h3>
              </div>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary"
              >
                <Icon name="instagram" size={14} />
                View on Instagram
              </a>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(8, 1fr)",
                gap: 8,
              }}
            >
              {socialImages.map((category, idx) => (
                <a
                  key={category.name + idx}
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "block",
                    aspectRatio: "1 / 1",
                    overflow: "hidden",
                    borderRadius: 10,
                    background: "var(--cream-deep)",
                  }}
                >
                  <img
                    src={category.image}
                    alt=""
                    loading="lazy"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 600ms var(--ease-soft)",
                    }}
                  />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </>
  );
}