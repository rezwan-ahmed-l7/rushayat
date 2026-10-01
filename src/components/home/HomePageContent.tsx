"use client";

import Link from "next/link";
import { useState } from "react";

type IconName =
  | "search" | "user" | "bag" | "heart" | "eye" | "arrow" | "chevron"
  | "shield" | "truck" | "chat" | "instagram" | "menu" | "close";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 1.55, strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const, "aria-hidden": true,
  };
  const paths: Record<IconName, React.ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.2 4.2" /></>,
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20c.8-3.2 3-5 6.5-5s5.7 1.8 6.5 5" /></>,
    bag: <><path d="M5 8.5h14l-1 11H6l-1-11Z" /><path d="M9 8.5V6a3 3 0 0 1 6 0v2.5" /></>,
    heart: <path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" />,
    eye: <><path d="M2.5 12s3.4-5 9.5-5 9.5 5 9.5 5-3.4 5-9.5 5-9.5-5-9.5-5Z" /><circle cx="12" cy="12" r="2.2" /></>,
    arrow: <><path d="M4 12h15" /><path d="m14 7 5 5-5 5" /></>,
    chevron: <path d="m8 10 4 4 4-4" />,
    shield: <><path d="M12 3 19 6v5c0 4.8-3 8.1-7 10-4-1.9-7-5.2-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    truck: <><path d="M3 6h11v10H3z" /><path d="M14 10h4l3 3v3h-7z" /><circle cx="7" cy="18" r="1.7" /><circle cx="18" cy="18" r="1.7" /></>,
    chat: <><path d="M4 5.5h16v11H8l-4 3v-14Z" /><path d="M8 10h8M8 13h5" /></>,
    instagram: <><rect x="4" y="4" width="16" height="16" rx="4" /><circle cx="12" cy="12" r="3.5" /><circle cx="17.2" cy="6.8" r=".7" fill="currentColor" stroke="none" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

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

const products = [
  { name: "Heart Locket Necklace", price: "৳1,250", oldPrice: "", loves: "24", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=88" },
  { name: "Crystal Stud Earrings", price: "৳750", oldPrice: "", loves: "15", image: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&w=900&q=88" },
  { name: "Dainty Rose Ring", price: "৳855", oldPrice: "৳950", loves: "33", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=88", badge: "-10%" },
  { name: "Pearl Bracelet", price: "৳1,100", oldPrice: "", loves: "18", image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=88" },
  { name: "Elegant Hand Bag", price: "৳1,850", oldPrice: "", loves: "21", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=88" },
];


function RushayatLogo({ footer = false }: { footer?: boolean }) {
  return (
    <span className={"rushayat-logo" + (footer ? " footer-rushayat-logo" : "")}>
      <span className="rushayat-wordmark">Rushayat</span>
      <svg className="rushayat-leafmark" viewBox="0 0 64 58" aria-hidden="true">
        <path d="M10 51C22 39 34 25 51 8" />
        <path d="M20 39C14 35 12 29 15 23C22 24 26 29 25 34" />
        <path d="M29 30C25 24 26 18 31 14C37 18 38 24 34 29" />
        <path d="M39 20C37 14 40 9 46 6C50 12 48 17 43 21" />
        <path d="M14 45C9 44 5 40 5 35C11 34 16 38 18 43" />
      </svg>
    </span>
  );
}

function ProductCard({ product }: { product: (typeof products)[number] }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
        <img src={product.image} alt={product.name} className="product-image" />
        <div className="product-actions" aria-label={product.name + " actions"}>
          <button type="button" aria-label={"Love " + product.name}><Icon name="heart" size={18} /></button>
          <button type="button" aria-label={"View " + product.name}><Icon name="eye" size={18} /></button>
          <button type="button" aria-label={"Add " + product.name + " to bag"}><Icon name="bag" size={18} /></button>
        </div>
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <div className="product-meta">
          <div className="price">
            {product.oldPrice ? <del>{product.oldPrice}</del> : null}
            <strong>{product.price}</strong>
          </div>
          <div className="love-count" aria-label={product.loves + " loves"}><span>♥</span> {product.loves}</div>
        </div>
      </div>
    </article>
  );
}

export default function HomePageContent() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main>
      <div className="announcement">
        <div className="site-shell announcement-inner">
          <span>Welcome to Rushayat <span aria-hidden="true">♡</span></span>
          <span>Chat with us before you pay</span>
          <div className="announcement-links">
            <Link href="/about">About Us</Link><Link href="/contact">Contact</Link><Link href="/account/orders">Track Order</Link>
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="site-shell header-inner">
          <Link className="brand" href="/" aria-label="Rushayat home">
            <RushayatLogo />
            <span className="brand-tagline">FASHION · BEAUTY · ACCESSORIES</span>
          </Link>

          <nav className={"desktop-nav" + (menuOpen ? " mobile-open" : "")} aria-label="Primary navigation">
            <Link className="active" href="/">Home</Link>
            <Link href="/shop">Shop <Icon name="chevron" size={14} /></Link>
            <Link href="/shop">Collections <Icon name="chevron" size={14} /></Link>
            <Link href="/shop?sort=new">New Arrivals</Link><Link href="/blog">Blog</Link><Link href="/contact">Contact</Link>
          </nav>

          <div className="header-actions">
            <button type="button" aria-label="Search"><Icon name="search" /></button>
            <Link href="/account" aria-label="Account"><Icon name="user" /></Link>
            <Link href="/cart" className="bag-link" aria-label="Shopping bag"><Icon name="bag" /><span>0</span></Link>
            <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="site-shell hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">Designed for you,</p>
            <h1>Made to <em>Shine</em></h1>
            <p className="hero-description">Timeless jewelry, beauty &amp; accessories<br />that celebrate your elegance every day.</p>
            <div className="hero-buttons">
              <Link className="button button-primary" href="/shop">Shop Now</Link>
              <Link className="text-link" href="/shop">Explore Collections <Icon name="arrow" size={17} /></Link>
            </div>
            <div className="trust-row">
              <div><Icon name="shield" size={21} /><span><strong>Handpicked Quality</strong><small>Premium materials</small></span></div>
              <div><Icon name="chat" size={21} /><span><strong>Chat Before You Pay</strong><small>Ask, confirm &amp; decide</small></span></div>
              <div><Icon name="truck" size={21} /><span><strong>Flexible Delivery</strong><small>Across Bangladesh</small></span></div>
            </div>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1500&q=90" alt="Gold jewelry arranged on soft fabric" />
            <div className="hero-dots" aria-hidden="true"><span className="selected" /><span /><span /><span /></div>
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="site-shell">
          <SectionHeading eyebrow="Shop by category" title="Explore Our Categories" />
          <div className="category-grid">
            {categories.map((category) => (
              <Link href={"/shop?category=" + encodeURIComponent(category.name.toLowerCase())} className="category-card" key={category.name}>
                <img src={category.image} alt="" /><span>{category.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section featured-section">
        <div className="site-shell">
          <div className="section-heading-row">
            <SectionHeading eyebrow="Featured products" title="Handpicked Just For You" align="left" />
            <div className="section-controls">
              <Link className="view-all" href="/shop">View All</Link><button type="button" aria-label="Previous products">‹</button><button type="button" aria-label="Next products">›</button>
            </div>
          </div>
          <div className="product-grid">{products.map((product) => <ProductCard key={product.name} product={product} />)}</div>
        </div>
      </section>

      <section className="section discovery-section">
        <div className="site-shell discovery-grid">
          <div className="collection-banner">
            <img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=88" alt="Woman wearing elegant jewelry" />
            <div className="collection-copy">
              <p className="eyebrow">New collection</p><h2>Elegance in Every Detail</h2>
              <p>Discover timeless pieces that elevate your everyday.</p>
              <Link className="button button-primary" href="/shop">Explore Now</Link>
            </div>
          </div>
          <div className="service-panel">
            <ServiceItem icon="shield" title="Handpicked Quality" description="Premium & carefully selected pieces." />
            <ServiceItem icon="chat" title="Chat Before You Pay" description="Ask, confirm, then order." />
            <ServiceItem icon="truck" title="Flexible Delivery" description="Delivery options based on your location." />
            <ServiceItem icon="heart" title="Dedicated Support" description="We’re here to help." />
          </div>
        </div>
      </section>

      <section className="social-strip">
        <div className="site-shell social-inner">
          <div className="social-label"><span className="eyebrow">Follow Rushayat</span><strong>@rushayat_official</strong></div>
          <div className="social-images">{categories.slice(0, 8).map((category) => <img key={category.name} src={category.image} alt="" />)}</div>
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="instagram-link"><Icon name="instagram" size={17} /> View on Instagram</a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="site-shell footer-grid">
          <div className="footer-brand">
            <Link className="brand footer-logo" href="/"><RushayatLogo footer /></Link>
            <p>Your one-stop destination for jewelry, beauty &amp; accessories.<br />Made with love, just for you.</p>
            <div className="footer-socials"><a href="#" aria-label="Facebook">f</a><a href="https://instagram.com" aria-label="Instagram">◎</a><a href="#" aria-label="TikTok">♪</a></div>
          </div>
          <FooterColumn title="Shop" links={["All Products", "Jewelry", "Rings", "Earrings", "Bracelets", "Watches", "Bags", "Beauty", "Accessories"]} />
          <FooterColumn title="Customer Service" links={["Track Order", "Contact Us", "FAQ"]} />
          <FooterColumn title="Information" links={["About Us", "Our Story", "Blog", "Terms & Conditions", "Privacy Policy"]} />
          <div className="newsletter">
            <h3>Stay in the loop</h3><p>Get occasional updates on new arrivals and special offers.</p>
            <form><input type="email" placeholder="Enter your email" aria-label="Email address" /><button className="button button-primary" type="submit">Subscribe</button></form>
          </div>
        </div>
        <div className="site-shell footer-bottom"><span>© {new Date().getFullYear()} Rushayat. All rights reserved.</span><span>Designed for a warmer way to shop.</span></div>
      </footer>
    </main>
  );
}

function SectionHeading({ eyebrow, title, align = "center" }: { eyebrow: string; title: string; align?: "left" | "center" }) {
  return <div className={"section-heading" + (align === "left" ? " align-left" : "")}><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>;
}

function ServiceItem({ icon, title, description }: { icon: IconName; title: string; description: string }) {
  return <div className="service-item"><span className="service-icon"><Icon name={icon} size={20} /></span><div><strong>{title}</strong><p>{description}</p></div></div>;
}

function FooterColumn({ title, links }: { title: string; links: string[] }) {
  return <div className="footer-column"><h3>{title}</h3>{links.map((link) => <Link href="/shop" key={link}>{link}</Link>)}</div>;
}
