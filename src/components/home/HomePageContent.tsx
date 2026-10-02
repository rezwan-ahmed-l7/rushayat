"use client";

import Link from "next/link";
import Icon from "@/components/shared/Icon";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import {
  BrandButterfly,
  BrandFlower,
  BrandMonogram,
  BrandSignature,
  ChapterMark,
  EditorialSection,
  Eyebrow,
} from "@/components/shared/Brand";
import { categories as catalogCategories, products } from "@/lib/catalog";

const featuredProducts = products.slice(0, 5);
const categoryTiles = catalogCategories.slice(0, 6);

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1600&q=92";
const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=90";
const STORY_PORTRAIT =
  "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=88";
const DETAIL_IMAGE =
  "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=88";

export default function HomePageContent() {
  return (
    <div className="rush-home">
      <StorefrontHeader activeNav="home" />

      <main>
        {/* ============================================================
            HERO — "Made to Shine" — large editorial composition
           ============================================================ */}
        <section className="ed-hero" aria-labelledby="home-heading">
          <div className="ed-hero-flower" aria-hidden="true">
            <BrandFlower variant="watermark" size={780} />
          </div>
          <div className="ed-hero-butterfly" aria-hidden="true">
            <BrandButterfly size={120} />
          </div>

          <div className="site-shell ed-hero-grid">
            <div className="ed-hero-meta">
              <div className="ed-hero-meta-issue">
                <ChapterMark number="01" label="Issue / Volume One" />
              </div>
              <p className="ed-hero-meta-tag">
                An independent edit of jewelry, beauty & accessories —
                curated in Bangladesh.
              </p>
              <div className="ed-hero-meta-stats">
                <div className="ed-hero-meta-stat">
                  <span>Curated</span>
                  <strong>By hand</strong>
                </div>
                <div className="ed-hero-meta-stat">
                  <span>Made for</span>
                  <strong>Everyday shine</strong>
                </div>
                <div className="ed-hero-meta-stat">
                  <span>Delivered</span>
                  <strong>Across ৬৪ districts</strong>
                </div>
              </div>
            </div>

            <div className="ed-hero-copy">
              <Eyebrow tone="gold" withMark>
                Spring 2026 · Editorial
              </Eyebrow>
              <h1 id="home-heading" className="ed-hero-title">
                <span className="ed-hero-title-row">Made to</span>
                <span className="ed-hero-title-row ed-hero-title-italic">
                  Shine
                </span>
              </h1>
              <p className="ed-hero-lede">
                A small, considered edit of pieces that earn their place in
                your everyday. Look slowly, ask freely, and choose what
                truly feels like you.
              </p>
              <div className="ed-hero-actions">
                <Link href="/shop" className="btn btn-primary btn-lg">
                  Shop the collection <Icon name="arrow" size={14} />
                </Link>
                <Link href="/chat" className="ed-hero-text-link">
                  <span className="ed-hero-text-link-mark" aria-hidden="true" />
                  <span>Or talk to us before you buy</span>
                  <span className="ed-hero-text-link-arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </div>
              <BrandSignature kicker="Rushayat · Made to Shine" />
            </div>

            <div className="ed-hero-art">
              <div className="ed-hero-art-frame">
                <img
                  src={HERO_IMAGE}
                  alt="Gold jewelry arranged on warm cream fabric"
                />
                <div className="ed-hero-art-frame-overlay" />
                <div className="ed-hero-art-frame-rule" />
              </div>
              <aside className="ed-hero-art-caption">
                <BrandMonogram size={42} />
                <div>
                  <p className="ed-hero-art-caption-eyebrow">Rushayat / 01</p>
                  <p className="ed-hero-art-caption-title">
                    Everyday, but <em>elevated</em>.
                  </p>
                  <p className="ed-hero-art-caption-body">
                    Pieces designed to live with — not to be saved for
                    someday.
                  </p>
                </div>
              </aside>
              <div className="ed-hero-art-number" aria-hidden="true">01</div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CATEGORIES — Asymmetric editorial mosaic
           ============================================================ */}
        <EditorialSection
          variant="paper"
          watermark="butterfly"
          watermarkPosition="tl"
          watermarkSize={280}
          className="ed-categories"
          ariaLabel="Shop categories"
        >
          <div className="site-shell">
            <header className="ed-section-head">
              <div>
                <ChapterMark number="02" label="The Rushayat Edit" />
                <h2 className="ed-section-title">
                  Find your <em>kind</em> of beautiful.
                </h2>
              </div>
              <p className="ed-section-lede">
                Start with a category, follow what catches your eye, and
                discover the pieces worth keeping. Every edit is small,
                seasonal, and chosen with intention.
              </p>
            </header>

            <div className="ed-category-mosaic">
              {categoryTiles.map((category, index) => (
                <Link
                  key={category.slug}
                  href={`/shop?category=${encodeURIComponent(category.slug)}`}
                  className={
                    "ed-category-tile" +
                    (index === 0 ? " ed-category-tile-feature" : "") +
                    (index === 1 ? " ed-category-tile-tall" : "") +
                    (index === 4 ? " ed-category-tile-wide" : "")
                  }
                >
                  <img src={category.image} alt="" loading="lazy" />
                  <span className="ed-category-tile-shade" aria-hidden="true" />
                  <span className="ed-category-tile-rule" aria-hidden="true" />
                  <span className="ed-category-tile-copy">
                    <span className="ed-category-tile-num">
                      0{index + 1}
                    </span>
                    <span className="ed-category-tile-name">
                      {category.name}
                    </span>
                    <span className="ed-category-tile-cta">
                      Explore
                      <span className="ed-category-tile-arrow" aria-hidden="true">→</span>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            FEATURED PRODUCTS — Asymmetric editorial spread
           ============================================================ */}
        <EditorialSection
          variant="warm"
          watermark="flower"
          watermarkPosition="br"
          watermarkSize={420}
          className="ed-featured"
          ariaLabel="Selected pieces"
        >
          <div className="site-shell">
            <header className="ed-section-head ed-section-head-split">
              <div>
                <ChapterMark number="03" label="Worth a second look" />
                <h2 className="ed-section-title">
                  Selected <em>pieces</em>
                </h2>
              </div>
              <div className="ed-section-head-extra">
                <p className="ed-section-lede">
                  A small handful of favorites, picked because they felt
                  right — not because they were new.
                </p>
                <Link href="/shop" className="ed-section-head-link">
                  View all pieces
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </header>

            <div className="ed-featured-spread">
              {featuredProducts.map((product, index) => (
                <div
                  key={product.slug}
                  className={
                    "ed-featured-slot" +
                    (index === 0 ? " ed-featured-slot-hero" : "") +
                    (index === 1 ? " ed-featured-slot-tall" : "") +
                    (index === 2 ? " ed-featured-slot-right" : "")
                  }
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            STORY — "Shop with a little more conversation"
           ============================================================ */}
        <EditorialSection
          variant="default"
          watermark="butterfly"
          watermarkPosition="br"
          watermarkSize={260}
          className="ed-story"
          ariaLabel="A different kind of storefront"
        >
          <div className="site-shell ed-story-grid">
            <div className="ed-story-art">
              <div className="ed-story-art-frame">
                <img src={EDITORIAL_IMAGE} alt="Woman wearing elegant jewelry" loading="lazy" />
              </div>
              <div className="ed-story-art-stamp">
                <span>R/2026</span>
                <span className="ed-story-art-stamp-rule" aria-hidden="true" />
                <span>Editorial</span>
              </div>
              <div className="ed-story-art-secondary">
                <img src={STORY_PORTRAIT} alt="A polished detail" loading="lazy" />
                <div className="ed-story-art-secondary-note">
                  <BrandMonogram size={40} />
                  <p>
                    “Slow commerce — the kind that lets a single question
                    become a real conversation.”
                  </p>
                </div>
              </div>
            </div>

            <div className="ed-story-copy">
              <ChapterMark number="04" label="A different kind of storefront" />
              <h2 className="ed-section-title">
                Shop with a little more <em>conversation.</em>
              </h2>
              <p className="ed-story-lede">
                Rushayat grew from social commerce, where a good purchase
                starts with a question. Ask about a piece, confirm
                availability, make an offer when bargaining is open, then
                agree on the final order before you pay.
              </p>
              <ol className="ed-story-steps">
                <li>
                  <span className="ed-story-step-num">I</span>
                  <div>
                    <strong>Ask first.</strong>
                    <p>Questions and availability, without pressure.</p>
                  </div>
                </li>
                <li>
                  <span className="ed-story-step-num">II</span>
                  <div>
                    <strong>Agree clearly.</strong>
                    <p>Your final price and order details stay visible.</p>
                  </div>
                </li>
                <li>
                  <span className="ed-story-step-num">III</span>
                  <div>
                    <strong>Pay directly.</strong>
                    <p>Simple bKash payment, manually verified.</p>
                  </div>
                </li>
              </ol>
              <div className="ed-story-actions">
                <Link href="/chat" className="btn btn-primary">
                  Start a conversation <Icon name="arrow" size={13} />
                </Link>
                <Link href="/shop" className="btn btn-link">
                  Or keep browsing the shop
                </Link>
              </div>
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            SERVICE STRIP — A wall of "in our studio" notes
           ============================================================ */}
        <EditorialSection
          variant="ink"
          watermark="flower"
          watermarkPosition="tl"
          watermarkSize={360}
          className="ed-service"
          ariaLabel="How Rushayat works"
        >
          <div className="site-shell">
            <header className="ed-section-head ed-section-head-light">
              <div>
                <ChapterMark number="05" label="How we work" tone="light" />
                <h2 className="ed-section-title">
                  In our <em>studio</em>
                </h2>
              </div>
              <p className="ed-section-lede">
                Four small promises that shape every order, every chat, and
                every piece we choose to keep in the edit.
              </p>
            </header>
            <div className="ed-service-strip">
              <article className="ed-service-card">
                <span className="ed-service-card-num">01</span>
                <strong>Human support</strong>
                <p>Chat before you pay — always with a real person.</p>
              </article>
              <article className="ed-service-card">
                <span className="ed-service-card-num">02</span>
                <strong>Flexible discovery</strong>
                <p>Request pieces that are not currently stocked.</p>
              </article>
              <article className="ed-service-card">
                <span className="ed-service-card-num">03</span>
                <strong>Clear payment</strong>
                <p>Direct bKash with manual verification.</p>
              </article>
              <article className="ed-service-card">
                <span className="ed-service-card-num">04</span>
                <strong>Bangladesh delivery</strong>
                <p>Tracked delivery arranged through our courier partner.</p>
              </article>
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            DETAIL — A close-up "from the edit" callout
           ============================================================ */}
        <EditorialSection
          variant="paper"
          watermark="none"
          className="ed-detail"
        >
          <div className="site-shell ed-detail-grid">
            <div className="ed-detail-art">
              <img src={DETAIL_IMAGE} alt="Detail of a hand-finished piece" />
              <span className="ed-detail-art-stamp">
                <BrandMonogram size={36} />
                <span>The edit</span>
              </span>
            </div>
            <div className="ed-detail-copy">
              <ChapterMark number="06" label="From the edit" />
              <h2 className="ed-section-title">
                Small things, <em>carefully</em> kept.
              </h2>
              <p>
                Every piece in the edit is photographed, written about, and
                handled before it ever reaches the storefront. Nothing
                here is a clearance bin. Nothing is rushed.
              </p>
              <ul className="ed-detail-list">
                <li>
                  <Icon name="check" size={14} />
                  <span>Hand-finished, photographed in our Dhaka studio.</span>
                </li>
                <li>
                  <Icon name="check" size={14} />
                  <span>One-of-one and small-batch pieces only.</span>
                </li>
                <li>
                  <Icon name="check" size={14} />
                  <span>Updated seasonally — never a runaway catalog.</span>
                </li>
              </ul>
              <Link href="/shop" className="btn btn-secondary">
                Explore the full edit <Icon name="arrow" size={12} />
              </Link>
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            INSTAGRAM STRIP — @rushayat_official
           ============================================================ */}
        <EditorialSection
          variant="paper"
          watermark="none"
          className="ed-igra"
        >
          <div className="site-shell">
            <header className="ed-section-head ed-section-head-split">
              <div>
                <ChapterMark number="07" label="In the studio" />
                <h2 className="ed-section-title">
                  <em>@rushayat_official</em>
                </h2>
              </div>
              <div className="ed-section-head-extra">
                <p className="ed-section-lede">
                  A glimpse of pieces before they hit the edit. Follow the
                  studio on Instagram to see what we&apos;re working on.
                </p>
                <a
                  href="https://instagram.com/rushayat_official"
                  target="_blank"
                  rel="noreferrer"
                  className="ed-section-head-link"
                >
                  View on Instagram
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </header>
            <div className="ed-igra-strip">
              {[
                featuredProducts[0],
                ...products.slice(2, 7),
              ].map((product, idx) => (
                <a
                  key={product?.slug ?? idx}
                  href={`/product/${product?.slug ?? ""}`}
                  className="ed-igra-tile"
                  aria-label={`View ${product?.name ?? "piece"}`}
                >
                  <img
                    src={product?.image}
                    alt={product?.name}
                    loading="lazy"
                  />
                  <span className="ed-igra-tile-overlay" aria-hidden="true">
                    <Icon name="instagram" size={16} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </EditorialSection>

        {/* ============================================================
            FINAL — Closing CTA with editorial quote
           ============================================================ */}
        <EditorialSection
          variant="warm"
          watermark="butterfly"
          watermarkPosition="tr"
          watermarkSize={320}
          className="ed-final"
        >
          <div className="site-shell ed-final-inner">
            <ChapterMark number="08" label="Whenever you're ready" />
            <h2 className="ed-section-title ed-section-title-large">
              Find something that feels <em>like you.</em>
            </h2>
            <p className="ed-final-lede">
              A small edit, a real conversation, and a piece that travels
              home with you. That is the whole of Rushayat.
            </p>
            <div className="ed-final-actions">
              <Link href="/shop" className="btn btn-primary btn-lg">
                Shop Rushayat <Icon name="arrow" size={13} />
              </Link>
              <Link href="/chat" className="btn btn-secondary btn-lg">
                Open a conversation <Icon name="chat" size={13} />
              </Link>
            </div>
            <BrandSignature kicker="Made to Shine · Volume One" />
          </div>
        </EditorialSection>
      </main>

      <StorefrontFooter />
    </div>
  );
}