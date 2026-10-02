"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/shared/Icon";
import StorefrontFooter from "@/components/shared/StorefrontFooter";
import { useCartCount } from "@/hooks/useCartCount";

type IconName =
  | "search" | "user" | "bag" | "heart" | "eye" | "arrow" | "chevron"
  | "shield" | "truck" | "chat" | "instagram" | "menu" | "close";

const categories = [
  { name: "Jewelry", image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=500&q=85" },
  { name: "Rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=500&q=85" },
  { name: "Earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=500&q=85" },
  { name: "Bracelets", image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=500&q=85" },
  { name: "Watches", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=500&q=85" },
  { name: "Bangles", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=500&q=85" },
  { name: "Bags", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=500&q=85" },
  { name: "Beauty", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=500&q=85" },
  { name: "Accessories", image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=500&q=85" },
];

const featuredProducts = [
  { name: "Heart Locket Necklace", price: "৳1,250", oldPrice: "", loves: "24", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=88", slug: "heart-locket-necklace" },
  { name: "Crystal Stud Earrings", price: "৳750", oldPrice: "", loves: "15", image: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=88", slug: "crystal-stud-earrings" },
  { name: "Dainty Rose Ring", price: "৳855", oldPrice: "৳950", loves: "33", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=88", slug: "dainty-rose-ring", badge: "-10%" },
  { name: "Pearl Bracelet", price: "৳1,100", oldPrice: "", loves: "18", image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=88", slug: "pearl-bracelet" },
  { name: "Elegant Hand Bag", price: "৳1,850", oldPrice: "", loves: "21", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=88", slug: "elegant-hand-bag" },
];

function FeaturedCard({ product }: { product: (typeof featuredProducts)[number] }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
        <Link href={`/product/${product.slug}`} className="product-image-link">
          <img src={product.image} alt={product.name} className="product-image" loading="lazy" />
        </Link>
        <div className="product-actions" aria-label={`${product.name} actions`}>
          <button type="button" aria-label={`Love ${product.name}`}>
            <Icon name="heart" size={18} />
          </button>
          <Link href={`/product/${product.slug}`} className="product-action-btn" aria-label={`View ${product.name}`}>
            <Icon name="eye" size={18} />
          </Link>
          <Link href={`/product/${product.slug}`} className="product-action-btn" aria-label={`View ${product.name}`}>
            <Icon name="bag" size={18} />
          </Link>
        </div>
      </div>
      <div className="product-info">
        <h3 className="product-name">
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <div className="product-meta">
          <div className="price">
            {product.oldPrice ? <del>{product.oldPrice}</del> : null}
            <strong>{product.price}</strong>
          </div>
          <div className="love-count" aria-label={`${product.loves} loves`}>
            <Icon name="heart" size={11} /> {product.loves}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function HomePageContent() {
  const [menuOpen, setMenuOpen] = useState(false);
  const cart = useCartCount();

  return (
    <>
      <main>
        <div className="announcement" role="region" aria-label="Site announcement">
          <div className="site-shell announcement-inner">
            <span>Welcome to Rushayat <span aria-hidden="true">♡</span></span>
            <span>Chat with us before you pay</span>
            <div className="announcement-links">
              <Link href="/shop">Shop</Link>
              <Link href="/chat">Chat</Link>
              <Link href="/account/orders">Track Order</Link>
            </div>
          </div>
        </div>

        <header className="site-header" role="banner">
          <div className="site-shell header-inner">
            <Link className="brand" href="/" aria-label="Rushayat home">
              <span className="brand-name">Rushayat</span><span className="brand-mark" aria-hidden="true">❧</span>
              <span className="brand-tagline">FASHION · BEAUTY · ACCESSORIES</span>
            </Link>

            <nav
              id="primary-nav"
              className={"desktop-nav" + (menuOpen ? " mobile-open" : "")}
              aria-label="Primary"
            >
              <Link className="active" href="/">Home</Link>
              <Link href="/shop">Shop <Icon name="chevron" size={14} /></Link>
              <Link href="/shop">Collections <Icon name="chevron" size={14} /></Link>
              <Link href="/shop?sort=new">New Arrivals</Link>
              <Link href="/chat">Chat</Link>
              <Link href="/account/orders">Track Order</Link>
            </nav>

            <div className="header-actions">
              <Link href="/search" aria-label="Search">
                <Icon name="search" />
              </Link>
              <Link href="/account" aria-label="Account">
                <Icon name="user" />
              </Link>
              <Link href="/cart" className="bag-link" aria-label={`Bag (${cart} items)`}>
                <Icon name="bag" />
                {cart > 0 ? <span>{cart}</span> : null}
              </Link>
              <button
                className="menu-toggle"
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="primary-nav"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                <Icon name={menuOpen ? "close" : "menu"} />
              </button>
            </div>
          </div>
        </header>

        <section className="hero" aria-labelledby="hero-heading">
          <div className="site-shell hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">Designed for you,</p>
              <h1 id="hero-heading">Made to <em>Shine</em></h1>
              <p className="hero-description">
                Jewelry, beauty &amp; accessories<br />
                to complete your every look.
              </p>
              <div className="hero-buttons">
                <Link className="button button-primary" href="/shop">Shop Now</Link>
                <Link className="text-link" href="/shop">Explore Collections <Icon name="arrow" size={17} /></Link>
              </div>
              <div className="trust-row">
                <div>
                  <Icon name="shield" size={21} />
                  <span><strong>Handpicked</strong><small>Curated with care</small></span>
                </div>
                <div>
                  <Icon name="chat" size={21} />
                  <span><strong>Chat Before You Pay</strong><small>Ask, bargain &amp; confirm</small></span>
                </div>
                <div>
                  <Icon name="truck" size={21} />
                  <span><strong>Trusted Delivery</strong><small>CarryBee delivery</small></span>
                </div>
              </div>
            </div>
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=90"
                alt="A styled jewelry arrangement on warm cream fabric"
              />
              <div className="hero-dots" aria-hidden="true">
                <span className="selected" />
                <span /><span /><span />
              </div>
            </div>
          </div>
        </section>

        <section className="section category-section" aria-labelledby="categories-heading">
          <div className="site-shell">
            <SectionHeading eyebrow="Shop by category" title="Explore Our Categories" />
            <div className="category-grid">
              {categories.map((category) => (
                <Link
                  href={`/shop?category=${encodeURIComponent(category.name.toLowerCase())}`}
                  className="category-card"
                  key={category.name}
                >
                  <img src={category.image} alt="" />
                  <span>{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section featured-section" aria-labelledby="featured-heading">
          <div className="site-shell">
            <div className="section-heading-row">
              <SectionHeading eyebrow="Featured products" title="Handpicked Just For You" align="left" />
              <div className="section-controls">
                <Link className="view-all" href="/shop">View All</Link>
                <button type="button" aria-label="Previous products">‹</button>
                <button type="button" aria-label="Next products">›</button>
              </div>
            </div>
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <FeaturedCard key={product.slug} product={product} />
              ))}
            </div>
          </div>
        </section>

        <section className="section discovery-section" aria-labelledby="discovery-heading">
          <div className="site-shell discovery-grid">
            <div className="collection-banner">
              <img
                src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=88"
                alt="Woman wearing elegant jewelry"
              />
              <div className="collection-copy">
                <p className="eyebrow">New collection</p>
                <h2 id="discovery-heading">Elegance in Every Detail</h2>
                <p>Discover pieces that make everyday moments feel a little more special.</p>
                <Link className="button button-primary" href="/shop">Explore Now</Link>
              </div>
            </div>
            <div className="service-panel">
              <ServiceItem icon="chat" title="Chat Before You Pay" description="Ask questions, confirm availability and agree on your order." />
              <ServiceItem icon="truck" title="Flexible Delivery" description="Delivery options and charges depend on your location." />
              <ServiceItem icon="shield" title="Manual Payment Check" description="Payment proof is reviewed before your order is processed." />
              <ServiceItem icon="heart" title="Made for You" description="Save favorites and discover pieces picked around your interests." />
            </div>
          </div>
        </section>

        <section className="social-strip" aria-labelledby="social-heading">
          <div className="site-shell social-inner">
            <div className="social-label">
              <span className="eyebrow">Follow Rushayat</span>
              <strong id="social-heading">@rushayat_official</strong>
            </div>
            <div className="social-images" aria-hidden="true">
              {categories.slice(0, 8).map((category) => (
                <img key={category.name} src={category.image} alt="" />
              ))}
            </div>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="instagram-link">
              <Icon name="instagram" size={17} /> View on Instagram
            </a>
          </div>
        </section>
      </main>
      <StorefrontFooter />
    </>
  );
}

function SectionHeading({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "left" | "center" }) {
  return (
    <div className={"section-heading" + (align === "left" ? " align-left" : "")}>
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
    </div>
  );
}

function ServiceItem({ icon, title, description }: { icon: IconName; title: string; description: string }) {
  return (
    <div className="service-item">
      <span className="service-icon"><Icon name={icon} size={20} /></span>
      <div><strong>{title}</strong><p>{description}</p></div>
    </div>
  );
}