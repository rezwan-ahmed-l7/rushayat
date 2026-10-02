"use client";

import Link from "next/link";
import Icon from "@/components/shared/Icon";
import StorefrontHeader from "@/components/shared/StorefrontHeader";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import ProductCard from "@/components/shared/ProductCard";
import { categories as catalogCategories, products } from "@/lib/catalog";

const featuredProducts = products.slice(0, 5);
const categoryTiles = catalogCategories.slice(0, 6);

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1600&q=92";
const EDITORIAL_IMAGE =
  "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=90";

export default function HomePageContent() {
  return (
    <div className="rush-home">
      <StorefrontHeader activeNav="home" showAnnouncement />

      <main>
        <section className="rush-home-hero" aria-labelledby="home-heading">
          <img className="rush-home-hero-flower" src="/brand/rushayat-flower-right.svg" alt="" aria-hidden="true" />
          <div className="site-shell rush-home-hero-grid">
            <div className="rush-home-hero-copy">
              <div className="rush-home-brand-signature">
                <img src="/brand/rushayat-butterfly-favicon.svg" alt="" aria-hidden="true" />
                <span>FASHION · BEAUTY · ACCESSORIES</span>
              </div>
              <p className="rush-home-kicker">Designed for you,</p>
              <h1 id="home-heading">Made to <em>Shine</em></h1>
              <p className="rush-home-hero-lede">
                Jewelry, beauty and accessories chosen for the little details
                that make your style feel like your own.
              </p>
              <div className="rush-home-actions">
                <Link href="/shop" className="btn btn-primary btn-lg">
                  Shop the collection <Icon name="arrow" size={14} />
                </Link>
                <Link href="/chat" className="rush-home-text-link">
                  <span>Talk to us before you buy</span><Icon name="arrow" size={13} />
                </Link>
              </div>
              <div className="rush-home-signature">
                <span className="rush-home-signature-line" />
                <span>Curated in Bangladesh · 01</span>
              </div>
            </div>

            <div className="rush-home-hero-art">
              <div className="rush-home-hero-image">
                <img src={HERO_IMAGE} alt="Gold jewelry arranged on warm cream fabric" />
              </div>
              <div className="rush-home-hero-caption">
                <span>RUSHAYAT / 01</span>
                <strong>Everyday, but elevated.</strong>
                <span>Pieces that feel like you.</span>
              </div>
              <div className="rush-home-hero-number" aria-hidden="true">01</div>
              <img className="rush-home-hero-butterfly" src="/brand/rushayat-butterfly-favicon.svg" alt="" aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="rush-home-category-intro">
          <div className="site-shell rush-home-section-head">
            <div>
              <p className="eyebrow">The Rushayat edit</p>
              <h2>Find your <em>kind</em> of beautiful.</h2>
            </div>
            <p>Start with a category, follow what catches your eye, and discover the pieces worth keeping.</p>
          </div>
        </section>

        <section className="rush-home-categories" aria-label="Shop categories">
          <div className="site-shell rush-home-category-grid">
            {categoryTiles.map((category, index) => (
              <Link
                key={category.slug}
                href={`/shop?category=${encodeURIComponent(category.slug)}`}
                className={index === 0 ? "rush-home-category rush-home-category-large" : "rush-home-category"}
              >
                <img src={category.image} alt="" loading="lazy" />
                <span className="rush-home-category-shade" />
                <span className="rush-home-category-copy">
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <strong>{category.name}</strong>
                  <span>Explore <Icon name="arrow" size={11} /></span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rush-home-featured section" aria-labelledby="featured-heading">
          <div className="site-shell">
            <div className="rush-home-section-head rush-home-products-head">
              <div>
                <p className="eyebrow">Selected pieces</p>
                <h2 id="featured-heading">Worth a second <em>look.</em></h2>
              </div>
              <Link href="/shop" className="rush-home-outline-link">View all pieces <Icon name="arrow" size={12} /></Link>
            </div>
            <div className="rush-home-product-grid">
              {featuredProducts.map((product, index) => (
                <div key={product.slug} className={index === 0 ? "rush-home-product-featured" : ""}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rush-home-story" aria-labelledby="story-heading">
          <div className="site-shell rush-home-story-grid">
            <div className="rush-home-story-image">
              <img src={EDITORIAL_IMAGE} alt="Woman wearing elegant jewelry" loading="lazy" />
              <div className="rush-home-story-stamp">R / 2026</div>
            </div>
            <div className="rush-home-story-copy">
              <p className="eyebrow">A different kind of storefront</p>
              <h2>Shop with a little more <em>conversation.</em></h2>
              <p>
                Rushayat grew from social commerce, where a good purchase starts
                with a question. Ask about a piece, confirm availability, make
                an offer when bargaining is open, then agree on the final order
                before you pay.
              </p>
              <div className="rush-home-points">
                <div><span>01</span><strong>Ask first.</strong><p>Questions and availability, without pressure.</p></div>
                <div><span>02</span><strong>Agree clearly.</strong><p>Your final price and order details stay visible.</p></div>
                <div><span>03</span><strong>Pay directly.</strong><p>Simple bKash payment, manually verified.</p></div>
              </div>
              <Link href="/chat" className="btn btn-secondary">Start a conversation <Icon name="arrow" size={12} /></Link>
            </div>
          </div>
        </section>

        <section className="rush-home-service">
          <div className="site-shell rush-home-service-grid">
            <div><span>01</span><strong>Human support</strong><p>Chat before you pay.</p></div>
            <div><span>02</span><strong>Flexible discovery</strong><p>Request pieces that are not currently stocked.</p></div>
            <div><span>03</span><strong>Clear payment</strong><p>Direct bKash with manual verification.</p></div>
            <div><span>04</span><strong>Bangladesh delivery</strong><p>Delivery arranged through our courier partner.</p></div>
          </div>
        </section>

        <section className="rush-home-final">
          <img src="/brand/rushayat-flower-right.svg" alt="" aria-hidden="true" />
          <div className="site-shell">
            <p className="eyebrow">Whenever you&apos;re ready</p>
            <h2>Find something that feels <em>like you.</em></h2>
            <Link href="/shop" className="btn btn-primary btn-lg">Shop Rushayat <Icon name="arrow" size={13} /></Link>
          </div>
        </section>
      </main>

      <StorefrontFooter />
    </div>
  );
}
