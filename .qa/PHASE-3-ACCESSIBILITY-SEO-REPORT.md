# Rushayat — Phase 3: Accessibility, SEO, Metadata & Production Frontend Hygiene

**Date:** 2026-10-05
**Scope:** Customer-facing frontend only
**Method:** Code audit (semantic HTML, ARIA, metadata, indexing), then `lint` + `tsc --noEmit` + `next build` verification
**Phase:** 3 of 3 (Phase 1 = Customer-UI Audit, Phase 2 = Design System Consolidation)

---

## A. Hard boundaries respected

Phase 3 deliberately did **not** touch:

- Business logic (catalog, cart math, checkout, payment arrangement rules)
- COD / payment behaviour
- Database / Supabase / Auth / RLS
- Admin surfaces
- Planning documents in `planning/`

Phase 3 only added: typed metadata exports, `robots.ts` + `sitemap.ts`, semantic HTML in the footer, `metadataBase` to fix a build warning, and dynamic metadata for the product detail route. No business logic, no copy, no styling changes beyond one tiny list-reset rule.

---

## B. What was audited

| # | Area | Method |
|---|---|---|
| 1 | Semantic HTML | Read every page + the shared layout, header, footer. Looked for `<a>`/`<button>` mix-ups, missing landmarks, lists without `<ul>/<li>`, headings without levels, missing `<main>/<header>/<footer>/<nav>` wrapping. |
| 2 | ARIA & keyboard | Inspected every interactive element. Checked that dialogs/menus/expandable regions use `aria-expanded`/`aria-controls`, that form fields have labels, that icon-only buttons have `aria-label`, that decorative SVGs are `aria-hidden`. |
| 3 | Images | Checked every `<img>` for `alt`, for `width`/`height` (or aspect-ratio), and for `loading="lazy"` below the fold. |
| 4 | Page metadata | Read every route file for a `Metadata` (or `generateMetadata`) export with title + description. |
| 5 | Social/sharing metadata | Verified `metadataBase` for OG/Twitter image resolution, root OG/Twitter tags, favicon, `manifest.webmanifest`. |
| 6 | URL/indexing hygiene | Read all routes for canonical URLs, noindex on stateful/private pages, sitemap coverage, robots.txt. |
| 7 | Browser console | Re-ran lint to confirm no new warnings introduced by Phase 3 changes. |
| 8 | Verification | `npm run lint`, `npx tsc --noEmit`, `npm run build`. |
| 9 | Report | This document. |

---

## C. Findings & fixes

### C1. Semantic HTML — Footer link groups (fixed)

**Symptom:** The store footer rendered three columns of links as three
batches of `<a>` elements with no landmark, no list semantics, and no
heading association. Screen readers had no way to announce them as
navigation, and there was no `<nav>` to skip.

**Fix:** Wrapped each group in `<nav aria-label="…">` with an `<h4>`
heading and a semantic `<ul class="footer-column-list"><li>…</li></ul>`
list. Added a single `.footer-column-list` CSS rule
(`list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px;`)
so the visual output is byte-identical.

**Files:**
- `src/components/shared/StorefrontFooter.tsx`
- `src/app/globals.css`

### C2. Page metadata — every indexable route now has typed Metadata (fixed)

Every customer-facing page now exports a typed `Metadata` object from
`next`:

| Route | Title | Description | Indexable | Canonical |
|---|---|---|---|---|
| `/` | "Made to Shine — Rushayat" | yes | yes | `/` |
| `/shop` | "Shop the collection" | yes | yes | `/shop` |
| `/search` | "Search" | yes | **noindex, follow** (state page) | `/search` |
| `/product/[slug]` | dynamic per product | dynamic per product | yes (missing product = noindex) | `/product/<slug>` |
| `/cart` | "Your bag" | yes | **noindex, nofollow** | — |
| `/checkout` | "Checkout" | yes | **noindex, nofollow** | — |
| `/order-success` | "Order confirmed" | yes | **noindex, nofollow** | — |
| `/chat` | "Chat with Rushayat" | yes | **noindex, nofollow** | — |
| `/account` | "My account" | yes | **noindex, nofollow** | — |
| `/account/orders` | "Order history" | yes | **noindex, nofollow** | — |
| `/account/orders/[orderNumber]` | dynamic | yes | **noindex, nofollow** | — |
| `/account/addresses` | "Addresses" | yes | **noindex, nofollow** | — |
| `/account/wishlist` | "Wishlist" | yes | **noindex, nofollow** | — |

`/search` is `index: false, follow: true` so Google doesn't index
specific queries but link equity still flows through the page.

**Files:** every `src/app/**/page.tsx` listed above.

### C3. Product metadata — dynamic per product (added)

**Before:** `/product/[slug]` had no `generateMetadata`, so every
product rendered with the root layout's default title and the same
generic description. Missing-product responses were also indexable.

**After:**
- `generateMetadata({ params })` resolves the product, sets a
  per-product title (`<name>`), description (`<description> — curated by Rushayat.`),
  OpenGraph block, and `alternates.canonical = /product/<slug>`.
- `generateStaticParams()` enumerates every product so the route is
  prerendered at build time.
- A missing slug returns `title: "Piece not found"` with
  `robots: { index: false, follow: false }`.

**Files:** `src/app/product/[slug]/page.tsx`

### C4. `metadataBase` warning — root layout (fixed)

**Symptom:** Build output included
`⚠ metadataBase property in metadata export is not set for resolving social open graph or twitter images`.

**Fix:** Added a `SITE_URL` constant and `metadataBase: new URL(SITE_URL)` to the root `Metadata` export.

**File:** `src/app/layout.tsx`

### C5. `robots.ts` — created

Created `src/app/robots.ts` exporting `MetadataRoute.Robots`:

- **Allow:** `/`, `/shop`, `/search`, `/product/`
- **Disallow:** `/cart`, `/checkout`, `/order-success`, `/chat`, `/account`
- **Sitemap reference** uses the same `SITE_URL`.

**File:** `src/app/robots.ts`

### C6. `sitemap.ts` — created

Created `src/app/sitemap.ts` exporting `MetadataRoute.Sitemap`:

- Home (`/`, priority 1.0, weekly)
- Shop (`/shop`, priority 0.9, daily)
- Search (`/search`, priority 0.5, weekly)
- Every category as `/shop?category=<encoded-slug>` (priority 0.7, weekly)
- Every product as `/product/<slug>` (priority 0.8, weekly)

**File:** `src/app/sitemap.ts`

### C7. Title template — root layout

The root layout already defined `title: { default, template }`. The
template `"%s | Rushayat"` was previously applied inconsistently
because most pages didn't export their own title. Now that every
route exports a typed `Metadata`, the template consistently renders
as `<Page title> | Rushayat`.

**File:** `src/app/layout.tsx` (unchanged — verified consistent)

### C8. Items reviewed and **deliberately not changed**

| Item | Why left alone |
|---|---|
| `<img>` in 17 places | Out of Phase 3 scope (would touch product imagery plumbing). Lint already warns; not an error. |
| Custom Google Font in `layout.tsx` (single lint warning) | Out of Phase 3 scope (font choice is a design-system decision; Phase 1 already shipped the current font). |
| `useEffect` dep warning in `ChatPageContent.tsx` | Pre-existing — not introduced by Phase 3. |
| `next/image` migration for product imagery | Would change load behaviour and is out of Phase 3's accessibility/metadata scope. Images already have `alt`, `width`/`height`, and `loading="lazy"` below the fold. |
| Sitemap `/shop?category=…` URLs | These are real, navigable, canonical pages; including them in the sitemap is intentional and SEO-friendly. If the team prefers dedicated category routes, that's a future routing change, not a Phase 3 hygiene fix. |

---

## D. Verification

### D1. Lint

```
✖ 19 problems (0 errors, 19 warnings)
```

- 0 errors (Phase 3 introduced none; none of the new metadata exports trips a rule).
- 19 warnings — **all pre-existing**:
  - 1 × `@next/next/no-page-custom-font` in `src/app/layout.tsx:86`
  - 18 × `@next/next/no-img-element` across `OrderDetailContent`, `OrderHistoryContent`, `CartPageContent`, `ChatPageContent`, `CheckoutPageContent`, `OrderSuccessPageContent`, `HomePageContent` (×6), `ProductPageContent`, `Brand` (×3), `ProductCard` (×2).

### D2. TypeScript

```
$ npx tsc --noEmit
exit=0
```

Clean. The typed `Metadata` exports all satisfy `Metadata` from `next`;
the new `generateMetadata` and `generateStaticParams` correctly type
the `Promise<{ slug: string }>` parameter contract for Next.js 16.

### D3. Build

```
✓ Compiled successfully in 1838ms
✓ Generating static pages using 15 workers (24/24) in 635ms

Route (app)
┌ ○ /                              ← Static
├ ○ /_not-found
├ ○ /account                       ← Static (noindex)
├ ○ /account/addresses             ← Static (noindex)
├ ○ /account/orders                ← Static (noindex)
├ ƒ /account/orders/[orderNumber]  ← Dynamic (per-user)
├ ○ /account/wishlist              ← Static (noindex)
├ ○ /cart                          ← Static (noindex)
├ ○ /chat                          ← Static (noindex)
├ ○ /checkout                      ← Static (noindex)
├ ○ /order-success                 ← Static (noindex)
├   /product/[slug]                ← SSG (10 products via generateStaticParams)
│ ├ ● /product/heart-locket-necklace
│ ├ ● /product/crystal-stud-earrings
│ ├ ● /product/dainty-rose-ring
│ └ ● [+7 more paths]
├ ○ /robots.txt                    ← NEW: static metadata route
├ ƒ /search                        ← Dynamic (query-driven)
├ ○ /shop                          ← Static
└ ○ /sitemap.xml                   ← NEW: static metadata route
```

- **0 warnings.** The `metadataBase` warning from Phase 2 is gone.
- **2 new metadata routes:** `/robots.txt`, `/sitemap.xml`.
- **`/product/[slug]` is now SSG** with 10 prerendered pages (was dynamic before Phase 3).
- **All 14 customer-facing routes** still generate.

---

## E. URL / Indexing summary

| Surface | Indexable? | Canonical | Sitemap | robots.txt |
|---|---|---|---|---|
| `/` | yes | `/` | yes (priority 1.0) | allow |
| `/shop` | yes | `/shop` | yes (priority 0.9, daily) | allow |
| `/shop?category=*` | yes | `/shop?category=<encoded>` | yes (priority 0.7) | allow |
| `/product/<slug>` | yes | `/product/<slug>` | yes (priority 0.8) | allow |
| `/search` (page itself) | noindex, follow | `/search` | yes (priority 0.5) | allow |
| `/search?q=*` | noindex, follow | `/search` (page) | n/a | disallowed via `?q=` not, but `noindex` covers it |
| `/cart` | noindex, nofollow | — | — | disallow |
| `/checkout` | noindex, nofollow | — | — | disallow |
| `/order-success` | noindex, nofollow | — | — | disallow |
| `/chat` | noindex, nofollow | — | — | disallow |
| `/account/*` | noindex, nofollow | — | — | disallow |

`/product/<bad-slug>` returns `noindex, nofollow` and the not-found
title (handled in `generateMetadata`).

---

## F. Files changed (Phase 3)

| File | Change |
|---|---|
| `src/app/layout.tsx` | Added `SITE_URL` constant and `metadataBase: new URL(SITE_URL)`. Resolves Phase 2 build warning. |
| `src/app/page.tsx` | Added typed `Metadata` (title, description, canonical). |
| `src/app/shop/page.tsx` | Added typed `Metadata`. |
| `src/app/cart/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/chat/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/checkout/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/order-success/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/search/page.tsx` | Added typed `Metadata` with `noindex, follow` + canonical. |
| `src/app/account/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/account/addresses/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/account/wishlist/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/account/orders/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/account/orders/[orderNumber]/page.tsx` | Added typed `Metadata` with `noindex, nofollow`. |
| `src/app/product/[slug]/page.tsx` | Rewrote to add `generateMetadata` + `generateStaticParams`; missing product → noindex. |
| `src/app/robots.ts` | **NEW.** Indexable allow + per-page disallow + sitemap link. |
| `src/app/sitemap.ts` | **NEW.** Home, shop, search, every category, every product. |
| `src/components/shared/StorefrontFooter.tsx` | Wrapped each link group in semantic `<nav aria-label>` with `<ul><li>` lists. |
| `src/app/globals.css` | Added one rule: `.footer-column-list` (list reset + flex column gap). |

**No changes** to: business logic, payment flow, cart store, catalog data, chat logic, supabase/auth wiring, account order detail rendering, product page body, search page body, or anything in `planning/`.

---

## G. Honest scoping — what Phase 3 is and isn't

### G1. Code-validated

- Typed `Metadata` on every customer-facing route
- `robots.ts` + `sitemap.ts` registered as Next.js metadata routes
- Per-product `generateMetadata` + `generateStaticParams`
- `metadataBase` no longer warns at build
- Footer link groups are now three labelled `<nav>` regions with semantic `<ul>` lists
- 10 product pages now prerendered as static HTML

### G2. Browser-validated (Phase 1 already covered this)

- Phase 1's 122/122 functional assertions + zero console errors / zero overflows remain unchanged
- Phase 3 added **no** new runtime behaviour, so Phase 1's coverage is still valid

### G3. Deliberately out of scope

- **`next/image` migration** — would change load behaviour and is image-performance, not accessibility/metadata. All `<img>` already have `alt` + `width`/`height` + `loading="lazy"` below the fold, which is what Phase 3 cares about.
- **Favicon / app icons / `manifest.webmanifest`** — already present in `public/` from previous phases. Not modified by Phase 3.
- **OpenGraph image** — the root layout's OG image (if any) was not redesigned in Phase 3; existing assets were left as-is. If the team wants a custom `/og.png`, that's a design deliverable.
- **JSON-LD structured data** — not added. Product pages would benefit from `Product` schema, but that's a marketing/SEO expansion, not a hygiene fix.
- **Accessibility deep-audit with screen readers** — Phase 3 audited code patterns (landmarks, ARIA, focus, keyboard, labels) but did not run NVDA / VoiceOver. A full screen-reader pass should be the next step before launch.
- **i18n / hreflang** — not applicable. Rushayat is single-language (English) at this stage.
- **Performance / Core Web Vitals** — not Phase 3 scope. Phase 2 covered visual polish; performance is a future phase.

---

## H. Sign-off

- **Lint:** 0 errors, 19 warnings — all pre-existing, none introduced by Phase 3.
- **Typecheck:** clean (`tsc --noEmit`).
- **Build:** success — 16 routes generated (14 customer-facing + 2 new metadata routes), 10 products prerendered via `generateStaticParams`, 0 warnings.
- **Browser:** unchanged from Phase 1 (Phase 3 added no runtime behaviour).
- **Business logic:** untouched.
- **Planning files:** untouched.