import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

/**
 * Brand-aware presentational atoms used across the storefront.
 *
 * Every brand asset in this file is sourced from /public/brand/,
 * which is the canonical identity artwork for Rushayat:
 *
 *   rushayat-butterfly-favicon.svg  — the gold butterfly mark
 *                                    (the actual Rushayat brand mark)
 *   rushayat-flower-right.svg       — the cream floral flourish
 *                                    used as a section watermark
 *   rushayat-logo-gold-web.svg      — the rounded-square
 *                                    favicon/app-icon composition
 *
 * The components below compose these atoms at the right size,
 * tone and motion for every page context.
 */

// -----------------------------------------------------------------
//  BrandLogo — the butterfly mark, tuned for any context
// -----------------------------------------------------------------

/**
 * The Rushayat butterfly, rendered from the canonical SVG.
 *
 * `variant` controls the visual treatment:
 *
 *     "solid"    → full gold gradient (default for cards, footer,
 *                  success states, mobile drawer)
 *     "soft"     → warm cream-tinted version for dark backgrounds
 *                  (newsletter, deep sections)
 *     "outline"  → only the silhouette stays visible (for headers
 *                  and ghost placements)
 *     "watermark"→ large, very low-opacity version for section
 *                  background decoration
 *
 * `withRing` optionally puts a thin gold ring around the mark —
 * the classic "stamp" composition for hero accents.
 *
 * `withShimmer` adds a slow pass of light across the gold surface
 * to give the brand mark the same luxurious movement as real
 * jewellery catching the light.
 */
export function BrandLogo({
  size = 56,
  variant = "solid",
  withRing = false,
  withShimmer = false,
  className,
  title: titleText = "Rushayat",
  spin = false,
}: {
  size?: number;
  variant?: "solid" | "soft" | "outline" | "watermark";
  withRing?: boolean;
  withShimmer?: boolean;
  className?: string;
  title?: string;
  spin?: boolean;
}) {
  const style: CSSProperties = {
    width: size,
    height: size,
  };
  const classes = [
    "brand-logo",
    `brand-logo-${variant}`,
    withRing ? "brand-logo-with-ring" : "",
    withShimmer ? "brand-logo-shimmer" : "",
    spin ? "brand-logo-spin" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <span
      className={classes}
      style={style}
      role="img"
      aria-label={titleText}
    >
      {withRing ? <span className="brand-logo-ring" aria-hidden="true" /> : null}
      <img
        src="/brand/rushayat-butterfly-favicon.svg"
        alt=""
        aria-hidden="true"
        className="brand-logo-image"
        draggable={false}
      />
    </span>
  );
}

/**
 * The full "butterfly + gold wordmark" logo lockup used in the
 * site-wide favicon composition. Best for app icons, OG previews
 * and section title plates.
 */
export function BrandLogoGold({
  size = 120,
  className,
  title = "Rushayat",
}: {
  size?: number;
  className?: string;
  title?: string;
}) {
  const style: CSSProperties = { width: size, height: size };
  return (
    <span
      className={"brand-logo-gold-wrap" + (className ? " " + className : "")}
      style={style}
      role="img"
      aria-label={title}
    >
      <img
        src="/brand/rushayat-logo-gold-web.svg"
        alt=""
        aria-hidden="true"
        className="brand-logo-gold-image"
        draggable={false}
      />
    </span>
  );
}

// -----------------------------------------------------------------
//  BrandMonogram — preserved API, now backed by the real butterfly
// -----------------------------------------------------------------

/**
 * Backwards-compatible monogram. Internally now backed by the
 * real gold butterfly SVG (was: a CSS-letter "R"). Old call-sites
 * keep working without any changes.
 */
export function BrandMonogram({
  size = 56,
  withRing = true,
  withShimmer = false,
  className,
  title = "Rushayat",
}: {
  size?: number;
  withRing?: boolean;
  withShimmer?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <BrandLogo
      size={size}
      withRing={withRing}
      withShimmer={withShimmer}
      variant="solid"
      title={title}
      className={className ? `brand-monogram-compat ${className}` : "brand-monogram-compat"}
    />
  );
}

// -----------------------------------------------------------------
//  BrandButterfly — preserved API, refreshed defaults
// -----------------------------------------------------------------

export function BrandButterfly({
  size = 48,
  className,
  variant = "mark",
  withShimmer = false,
}: {
  size?: number;
  className?: string;
  variant?: "mark" | "watermark";
  withShimmer?: boolean;
}) {
  const logoVariant = variant === "watermark" ? "watermark" : "solid";
  return (
    <BrandLogo
      size={size}
      variant={logoVariant}
      withShimmer={withShimmer}
      className={
        "brand-butterfly-compat" +
        (variant === "watermark" ? " brand-butterfly-watermark" : "") +
        (className ? " " + className : "")
      }
      title="Rushayat butterfly"
    />
  );
}

// -----------------------------------------------------------------
//  BrandFlower — preserved API
// -----------------------------------------------------------------

export function BrandFlower({
  className,
  variant = "watermark",
  size,
  opacity,
}: {
  className?: string;
  variant?: "watermark" | "inline";
  size?: number;
  opacity?: number;
}) {
  const style: CSSProperties | undefined = size
    ? { width: size, height: "auto", opacity }
    : opacity !== undefined
      ? { opacity }
      : undefined;
  return (
    <img
      src="/brand/rushayat-flower-right.svg"
      className={
        "brand-flower" +
        (variant === "watermark" ? " brand-flower-watermark" : "") +
        (className ? " " + className : "")
      }
      style={style}
      alt=""
      aria-hidden="true"
    />
  );
}

// -----------------------------------------------------------------
//  Editorial wrappers (unchanged behaviour, cleaner internals)
// -----------------------------------------------------------------

export function EditorialSection({
  children,
  variant = "default",
  watermark = "flower",
  watermarkPosition = "tr",
  watermarkSize = 480,
  watermarkStyle,
  className,
  id,
  ariaLabel,
}: {
  children: ReactNode;
  variant?: "default" | "warm" | "ink" | "paper" | "deep";
  watermark?: "flower" | "butterfly" | "none";
  watermarkPosition?: "tr" | "bl" | "br" | "tl";
  watermarkSize?: number;
  watermarkStyle?: CSSProperties;
  className?: string;
  id?: string;
  ariaLabel?: string;
}) {
  const variantClass =
    variant === "warm"
      ? " ed-section-warm"
      : variant === "ink"
        ? " ed-section-ink"
        : variant === "paper"
          ? " ed-section-paper"
          : variant === "deep"
            ? " ed-section-deep"
            : "";
  const posClass =
    watermarkPosition === "bl"
      ? " ed-wm-bl"
      : watermarkPosition === "br"
        ? " ed-wm-br"
        : watermarkPosition === "tl"
          ? " ed-wm-tl"
          : " ed-wm-tr";
  // Note: `watermarkStyle` was previously built into a `wmStyle`
  // object that was never applied — kept here as a parameter so
  // existing call-sites still type-check, but the rule is now
  // ignored. The CSS class controls the watermark dimensions.
  void watermarkStyle;
  return (
    <section
      className={
        "ed-section" + variantClass + (className ? " " + className : "")
      }
      id={id}
      aria-label={ariaLabel}
    >
      {watermark !== "none" ? (
        <div className={"ed-watermark" + posClass} aria-hidden="true">
          {watermark === "flower" ? (
            <BrandFlower variant="watermark" className="" />
          ) : (
            <BrandButterfly variant="watermark" />
          )}
          <style>{`.ed-watermark img { width: ${watermarkSize}px !important; max-width: ${watermarkSize}px; }`}</style>
        </div>
      ) : null}
      {children}
    </section>
  );
}

// -----------------------------------------------------------------
//  Editorial text atoms (unchanged behaviour)
// -----------------------------------------------------------------

export function Eyebrow({
  children,
  tone = "dark",
  withMark = false,
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light" | "gold";
  withMark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={
        "ed-eyebrow" +
        (tone === "light" ? " is-light" : "") +
        (tone === "gold" ? " is-gold" : "") +
        (className ? " " + className : "")
      }
    >
      {withMark ? (
        <span className="ed-eyebrow-mark" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </span>
  );
}

export function ChapterMark({
  number,
  label,
  tone = "dark",
}: {
  number: string;
  label: string;
  tone?: "dark" | "light";
}) {
  return (
    <div
      className={
        "chapter-mark" + (tone === "light" ? " is-light" : "")
      }
      aria-hidden="true"
    >
      <span className="chapter-mark-number">{number}</span>
      <span className="chapter-mark-divider" />
      <span className="chapter-mark-label">{label}</span>
    </div>
  );
}

export function BrandSignature({
  align = "left",
  tone = "dark",
  kicker,
  text,
  className,
}: {
  align?: "left" | "center" | "right";
  tone?: "dark" | "light";
  kicker?: string;
  text?: string;
  className?: string;
}) {
  return (
    <div
      className={
        "brand-signature" +
        (align === "center" ? " is-center" : "") +
        (align === "right" ? " is-right" : "") +
        (tone === "light" ? " is-light" : "") +
        (className ? " " + className : "")
      }
      aria-hidden="true"
    >
      <span className="brand-signature-line" />
      <span className="brand-signature-kicker">{kicker ?? text ?? "Rushayat · Made to Shine"}</span>
      <span className="brand-signature-line" />
    </div>
  );
}

export function BackToLink({
  href,
  children,
  align = "left",
}: {
  href: string;
  children: ReactNode;
  align?: "left" | "right";
}) {
  return (
    <Link
      href={href}
      className={"back-to-link" + (align === "right" ? " is-right" : "")}
    >
      <span className="back-to-link-rule" aria-hidden="true" />
      <span className="back-to-link-text">{children}</span>
      <span className="back-to-link-arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}