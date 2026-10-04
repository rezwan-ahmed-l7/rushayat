"use client";

import Link from "next/link";
import Icon from "@/components/shared/Icon";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import {
  BrandFlower,
  BrandMonogram,
  EditorialSection,
} from "@/components/shared/Brand";
import { categories as catalogCategories, products, formatBDT } from "@/lib/catalog";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1600&q=92";
const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=90";
const STORY_PORTRAIT =
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=88";

// Hero preview product (matches mockup "Crystal Stud Earrings")
const heroPreviewProduct = products.find((p) => p.slug === "crystal-stud-earrings") ?? products[0];

export default function HomePageContent() {
  return (
    <div className="rush-home">
      <StorefrontHeader activeNav="home" />

      <main>
        {/* ============================================================
            HERO — "Made to Shine" — clean premium composition
           ============================================================ */}
        <section className="ed-hero ed-hero-modern" aria-labelledby="home-heading">
          <div className="ed-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={680} />
          </div>

          <div className="site-shell ed-hero-grid ed-hero-grid-modern">
            <div className="ed-hero-copy">
              <p className="ed-hero-eyebrow">New Collection · Spring 2026</p>
              <h1 id="home-heading" className="ed-hero-title">
                <span className="ed-hero-title-row">Made to</span>
                <span className="ed-hero-title-row ed-hero-title-italic">
                  Shine
                </span>
              </h1>
              <p className="ed-hero-lede">
                Jewelry, beauty & accessories curated in Bangladesh. Look
                slowly, ask freely, and choose what truly feels like you.
              </p>
              <div className="ed-hero-actions">
                <Link href="/shop" className="btn btn-primary btn-lg">
                  Shop Now <Icon name="arrow" size={14} />
                </Link>
                <Link href="/shop?category=jewelry" className="btn btn-secondary btn-lg">
                  Explore Collections
                </Link>
              </div>
            </div>

            <div className="ed-hero-art ed-hero-art-modern">
              <div className="ed-hero-art-frame">
                <img
                  src={HERO_IMAGE}
                  alt="Gold jewelry arranged on warm cream fabric"
                />
              </div>
              {heroPreviewProduct ? (
                <Link
                  href={`/product/${heroPreviewProduct.slug}`}
                  className="ed-hero-preview"
                  aria-label={`View ${heroPreviewProduct.name}`}
                >
                  <span className="ed-hero-preview-image">
                    <img src={heroPreviewProduct.image} alt="" />
                  </span>
                  <span className="ed-hero-preview-meta">
                    <span className="ed-hero-preview-name">
                      {heroPreviewProduct.name}
                    </span>
                    <span className="ed-hero-preview-price">
                      ৳{formatBDT(heroPreviewProduct.price)}
                    </span>
                  </span>
                </Link>
              ) : null}
              <div className="ed-hero-art-stamp" aria-hidden="true">
                <BrandMonogram size={64} withShimmer />
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CATEGORIES — Horizontal circle thumbnails
           ============================================================ */}
        <EditorialSection
          variant="default"
          watermark="none"
          className="ed-categories ed-categories-modern"
          ariaLabel="Shop categories"
        >
          <div className="site-shell">
            <header className="ed-categories-head">
              <div>
                <p className="ed-categories-eyebrow">Browse The Edit</p>
                <h2 className="ed-categories-title">
                  Explore Our <em>Categories</em>
                </h2>
              </div>
              <Link href="/shop" className="ed-categories-viewall">
                View All <Icon name="arrow" size={12} />
              </Link>
            </header>

            <div className="ed-categories-strip">
              {catalogCategories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${encodeURIComponent(category.slug)}`}
                  className="ed-category-circle"
                >
                  <span className="ed-category-circle-thumb">
                    <img src={category.image} alt="" loading="lazy" />
                  </span>
                  <span className="ed-category-circle-name">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            FEATURED PRODUCTS — Clean 5-up grid with filter pills
           ============================================================ */}
        <EditorialSection
          variant="default"
          watermark="none"
          className="ed-featured ed-featured-modern"
          ariaLabel="Selected pieces"
        >
          <div className="site-shell">
            <header className="ed-featured-head">
              <div>
                <p className="ed-featured-eyebrow">Selected Pieces</p>
                <h2 className="ed-featured-title">
                  Handpicked Just <em>For You</em>
                </h2>
              </div>
              <div className="ed-featured-pills">
                <button type="button" className="ed-pill is-active">New</button>
                <button type="button" className="ed-pill">Best</button>
                <button type="button" className="ed-pill">Trending</button>
                <button type="button" className="ed-pill">Sale</button>
              </div>
              <Link href="/shop" className="ed-categories-viewall">
                View All <Icon name="arrow" size={12} />
              </Link>
            </header>

            <div className="ed-featured-grid">
              {products.slice(0, 5).map((product, index) => (
                <div key={product.slug} className="ed-featured-cell">
                  <span className="ed-featured-cell-badge">
                    0{index + 1}
                  </span>
                  <ProductCard product={product} showWishlist />
                </div>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            STORY — "Elegance in Every Detail"
           ============================================================ */}
        <EditorialSection
          variant="default"
          watermark="none"
          className="ed-story ed-story-modern"
          ariaLabel="Elegance in every detail"
        >
          <div className="site-shell ed-story-grid">
            <div className="ed-story-art">
              <div className="ed-story-art-frame">
                <img src={EDITORIAL_IMAGE} alt="Woman wearing elegant jewelry" loading="lazy" />
              </div>
              <div className="ed-story-art-secondary">
                <img src={STORY_PORTRAIT} alt="A polished detail" loading="lazy" />
              </div>
            </div>

            <div className="ed-story-copy">
              <p className="ed-story-eyebrow">Our Promise</p>
              <h2 className="ed-story-title">
                Elegance in <em>Every Detail</em>
              </h2>
              <p className="ed-story-lede">
                Rushayat grew from social commerce — a good purchase starts
                with a question. Chat with us, confirm availability, then
                agree on the final order before you pay.
              </p>

              <ul className="ed-trust-pills">
                <li className="ed-trust-pill">
                  <span className="ed-trust-pill-icon" aria-hidden="true">
                    <Icon name="truck" size={16} />
                  </span>
                  <div>
                    <strong>Fast Delivery</strong>
                    <span>Across all ৬৪ districts</span>
                  </div>
                </li>
                <li className="ed-trust-pill">
                  <span className="ed-trust-pill-icon" aria-hidden="true">
                    <Icon name="shield" size={16} />
                  </span>
                  <div>
                    <strong>Secure Payment</strong>
                    <span>bKash · COD · No card needed</span>
                  </div>
                </li>
                <li className="ed-trust-pill">
                  <span className="ed-trust-pill-icon" aria-hidden="true">
                    <Icon name="chat" size={16} />
                  </span>
                  <div>
                    <strong>24/7 Support</strong>
                    <span>Real human conversation</span>
                  </div>
                </li>
                <li className="ed-trust-pill">
                  <span className="ed-trust-pill-icon" aria-hidden="true">
                    <Icon name="check" size={16} />
                  </span>
                  <div>
                    <strong>Curated Quality</strong>
                    <span>Handpicked, hand-finished</span>
                  </div>
                </li>
              </ul>

              <div className="ed-story-actions">
                <Link href="/chat" className="btn btn-primary btn-lg">
                  Start a Conversation <Icon name="arrow" size={13} />
                </Link>
                <Link href="/shop" className="btn btn-link">
                  Or keep browsing
                </Link>
              </div>
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            INSTAGRAM STRIP — @rushayat_official
           ============================================================ */}
        <EditorialSection
          variant="default"
          watermark="none"
          className="ed-igra ed-igra-modern"
        >
          <div className="site-shell">
            <header className="ed-featured-head">
              <div>
                <p className="ed-featured-eyebrow">Follow The Studio</p>
                <h2 className="ed-featured-title">
                  <em>@rushayat_official</em>
                </h2>
              </div>
              <div></div>
              <a
                href="https://instagram.com/rushayat_official"
                target="_blank"
                rel="noreferrer"
                className="ed-categories-viewall"
              >
                View on Instagram <Icon name="instagram" size={12} />
              </a>
            </header>
            <div className="ed-igra-strip-modern">
              {products.slice(0, 7).map((product) => (
                <a
                  key={product.slug}
                  href={`/product/${product.slug}`}
                  className="ed-igra-tile-modern"
                  aria-label={`View ${product.name}`}
                >
                  <img src={product.image} alt={product.name} loading="lazy" />
                  <span className="ed-igra-tile-overlay-modern" aria-hidden="true">
                    <Icon name="instagram" size={18} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            NEWSLETTER BAND — Join the Rushayat Circle
           ============================================================ */}
        <section className="ed-newsletter" aria-labelledby="newsletter-heading">
          <div className="ed-newsletter-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={520} />
          </div>
          <div className="site-shell ed-newsletter-grid">
            <div className="ed-newsletter-copy">
              <p className="ed-newsletter-eyebrow">Stay In The Loop</p>
              <h2 id="newsletter-heading" className="ed-newsletter-title">
                Join the <em>Rushayat</em> Circle
              </h2>
              <p className="ed-newsletter-lede">
                Get first look at new pieces, seasonal edits, and quiet
                notes from our studio. No noise, just the good things.
              </p>
            </div>
            <form
              className="ed-newsletter-form"
              onSubmit={(event) => {
                event.preventDefault();
                const input = event.currentTarget.querySelector(
                  "input[type=email]",
                ) as HTMLInputElement | null;
                if (input && input.value) {
                  input.value = "";
                  input.setAttribute(
                    "placeholder",
                    "Thank you — you're on the list",
                  );
                }
              }}
            >
              <label htmlFor="ed-newsletter-email" className="visually-hidden">
                Email address
              </label>
              <input
                id="ed-newsletter-email"
                type="email"
                placeholder="your@email.com"
                required
                autoComplete="email"
              />
              <button type="submit" className="btn btn-champagne">
                Subscribe <Icon name="arrow" size={12} />
              </button>
            </form>
          </div>
        </section>
      </main>

      <StorefrontFooter />
    </div>
  );
}