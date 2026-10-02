import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

/**
 * Brand-aware presentational atoms used across the storefront.
 * These are the visual signatures of the Rushayat identity —
 * they exist so that pages can compose a genuinely editorial
 * hierarchy instead of repeating the same header logo everywhere.
 */

export function BrandMonogram({
  size = 56,
  withRing = true,
  className,
  title = "Rushayat",
}: {
  size?: number;
  withRing?: boolean;
  className?: string;
  title?: string;
}) {
  // A serif capital R inside a thin gold ring — used as an
  // editorial monogram on cards, success states, and footers.
  const style: CSSProperties = { width: size, height: size };
  return (
    <span
      className={"brand-monogram" + (className ? " " + className : "")}
      style={style}
      role="img"
      aria-label={title}
    >
      {withRing ? <span className="brand-monogram-ring" aria-hidden="true" /> : null}
      <span className="brand-monogram-letter" aria-hidden="true">R</span>
    </span>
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

export function BrandButterfly({
  size = 48,
  className,
  variant = "mark",
}: {
  size?: number;
  className?: string;
  variant?: "mark" | "watermark";
}) {
  const style: CSSProperties | undefined =
    variant === "watermark" ? undefined : { width: size, height: size };
  return (
    <img
      src="/brand/rushayat-butterfly-favicon.svg"
      className={
        "brand-butterfly" +
        (variant === "watermark" ? " brand-butterfly-watermark" : "") +
        (className ? " " + className : "")
      }
      style={style}
      alt=""
      aria-hidden="true"
    />
  );
}

export function BrandFlower({
  className,
  variant = "watermark",
  size,
}: {
  className?: string;
  variant?: "watermark" | "inline";
  size?: number;
}) {
  const style: CSSProperties | undefined = size
    ? { width: size, height: "auto" }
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
  const wmStyle: CSSProperties = {
    width: watermarkSize,
    height: "auto",
    ...watermarkStyle,
  };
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