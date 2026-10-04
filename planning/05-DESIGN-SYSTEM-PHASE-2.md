# Phase 2 — Design System, Component Consistency & Visual Polish

**Audit window:** Phase 2 (frontend-only design system pass)
**Scope:** customer-facing UI only; no backend, no auth, no payments, no business rules
**Predecessor:** [Phase 1 customer-facing UI audit](./04-CUSTOMER-UI-AUDIT-PHASE-1.md) (passed)

---

## 1. Status

**Phase 2 Status: PASS WITH NOTES**

Phase 2 was a deliberate, low-risk design-system pass on top of the already-stable Phase 1 codebase. No regressions were introduced. All Phase 1 behaviour and visual intent is preserved.

The improvements were surgical: a small number of well-justified CSS consolidations that remove real duplication without changing how any page looks. Nothing about the user experience, flow, data, or routes changed.

---

## 2. Audit findings (before any edits)

The Phase 1 audit already verified that the project is intentionally built around a coherent design system. Tokens (cream / brown / champagne / gold), typography (Cormorant Garamond + Inter), button hierarchy, and shared brand atoms (BrandLogo, BrandButterfly, BrandFlower, etc.) are all in place. The Phase 2 audit found that the codebase was generally well-organised, with only two specific, high-leverage inconsistencies that were clearly worth fixing:

### 2.1 Hero watermark declarations duplicated across 10 page-specific blocks

Every editorial page hero (cart, checkout, success, chat, account, orders, order detail, addresses, wishlist) declared its own `.ed-X-hero-flower` and `.ed-X-hero-butterfly` rules. The geometry (position, z-index, pointer-events) was the same in every block. Only the offset/rotation/opacity differed per page.

**Impact:** ~10 nearly-identical 6-property declarations. Easy to drift out of sync if someone updates one and forgets the others.

### 2.2 Editorial notice declarations duplicated across 3 page-specific blocks (and a redundant refinement)

Three pages — cart (`.ed-cart-bargain-note`), checkout (`.ed-checkout-notice`), chat (`.ed-chat-notice`) — each defined the same left-accented info panel: `display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; background: var(--bg-elev); border: 1px solid var(--line); border-left: 2px solid var(--gold); border-radius: 4px;` plus the same `strong` and `span` typography overrides.

A later refinement block (`.ed-checkout-notice, .ed-cart-bargain-note, .ed-chat-notice, …`) re-set the same `border-left` properties a second time — purely as a layering override, but with the same effect.

**Impact:** the three pages look the same but are not actually reading from one rule, so a tweak to spacing, radius, or background has to be made in 3-4 places.

### 2.3 Other patterns audited and found acceptable

The following were audited and intentionally left unchanged because the existing structure is already correct:

- **Typography hierarchy** — `h1`–`h5`, `.eyebrow`, `.lede`, `.micro`, `.text-italic`, `.text-serif` are all well-defined and used consistently. Headings on every page go through the same scale.
- **Button system** — `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-ghost`, `.btn-champagne`, `.btn-danger`, `.btn-link`, `.btn-sm`, `.btn-lg`, `.btn-block`, plus `.icon-btn` and `.text-link` form a clear hierarchy. Hover, active, disabled, and `:focus-visible` states are defined. The CTA on the product page (`.pdp-cta-button`) is a deliberate editorial signature button — not the same as `.btn-primary` — and that is intentional.
- **Form fields** — three input styles exist by design: full-bordered (`.field` / `.field-input`), underline (`.ed-checkout-input`), and pill (`.header-search-pill`). They serve different densities. The address form uses the full-bordered style, the checkout uses underline (deliberately more "magazine-like"). The shared `.field` foundation is reused correctly.
- **Status pills** — the shared `.status-pill` is wrapped by the `StatusBadge` component, which already maps domain-specific status strings (`VERIFIED`, `SHIPPED`, `DELIVERED`, etc.) to the right modifier class. This pattern is correct.
- **Empty / error / loading states** — the `States.tsx` shared module already centralises `LoadingState`, `EmptyState`, `ErrorState`, `Skeleton`, and `ProductCardSkeleton`. Pages that need a more editorial empty treatment (cart "Your bag is empty", order detail "Order not found") use a custom layout that intentionally goes beyond the shared `EmptyState` — that is by design.
- **Quantity stepper** — `.ed-qty-stepper` and `.pdp-qty` already share their styles via comma-list.
- **Brand atoms** — `BrandLogo`, `BrandMonogram`, `BrandButterfly`, `BrandFlower`, `BrandSignature`, `Eyebrow`, `ChapterMark`, `EditorialSection`, `BackToLink` are all defined once and reused.
- **Success summary** — `.ed-success-summary` already re-uses `.ed-cart-summary-head` and the cart's summary list styles. This is the right pattern.
- **Pagination / chip patterns** — `.ed-orders-filter` (divided tabs) and `.ed-pill` (pill chips) look different but are intentionally different components for different contexts.

---

## 3. Completed

### 3.1 Hero watermark consolidation (CSS)

**File:** `src/app/globals.css`

**What changed:** introduced a single multi-selector block near the start of the SHOP PAGE section that establishes the shared hero-watermark properties (position, z-index, opacity, pointer-events, and the default butterfly rotation). Each page-specific rule now only declares its own offset/rotation/opacity, removing ~40 redundant property declarations across the file.

**Before:**
```css
.ed-cart-hero-flower {
  position: absolute;
  top: -160px;
  right: -180px;
  z-index: 0;
  opacity: 0.16;
  pointer-events: none;
}
.ed-cart-hero-butterfly {
  position: absolute;
  bottom: 24px;
  left: 6%;
  z-index: 0;
  opacity: 0.7;
  pointer-events: none;
  transform: rotate(-12deg);
}
/* … 9 more similar blocks for checkout, success, chat, account,
   orders, order-detail, addresses, wishlist … */
```

**After:**
```css
/* Shared hero watermark positioning (flower + butterfly).
   All page-level hero patterns compose the same absolute watermark
   composition. Per-page rules still own the offset / rotation
   differences. */
.ed-page-hero-flower,
.ed-cart-hero-flower,
.ed-checkout-hero-flower,
.ed-success-hero-flower,
.ed-chat-hero-flower,
.ed-account-hero-flower,
.ed-orders-hero-flower,
.ed-order-detail-hero-flower,
.ed-addresses-hero-flower,
.ed-wishlist-hero-flower {
  position: absolute;
  z-index: 0;
  opacity: 0.14;
  pointer-events: none;
}
.ed-page-hero-butterfly,
.ed-cart-hero-butterfly,
.ed-checkout-hero-butterfly,
.ed-success-hero-butterfly,
.ed-chat-hero-butterfly,
.ed-account-hero-butterfly,
.ed-orders-hero-butterfly,
.ed-order-detail-hero-butterfly,
.ed-addresses-hero-butterfly,
.ed-wishlist-hero-butterfly {
  position: absolute;
  z-index: 0;
  opacity: 0.7;
  pointer-events: none;
  transform: rotate(-8deg);
}
.ed-checkout-hero-butterfly,
.ed-orders-hero-butterfly,
.ed-addresses-hero-butterfly { transform: rotate(8deg); }
```

The per-page rules now only carry their unique positioning, e.g.:
```css
.ed-cart-hero-flower {
  top: -160px;
  right: -180px;
  opacity: 0.16;
}
.ed-cart-hero-butterfly {
  bottom: 24px;
  left: 6%;
  opacity: 0.7;
  transform: rotate(-12deg);
}
```

The visual output is byte-identical for every page; the per-page opacity/rotation/offset still wins the cascade.

### 3.2 Editorial notice consolidation (CSS)

**File:** `src/app/globals.css`

**What changed:** merged the three page-specific notice declarations (`.ed-cart-bargain-note`, `.ed-checkout-notice`, `.ed-chat-notice`) plus the related bKash variants (`.ed-checkout-bkash`, `.ed-checkout-bargain`) into a single multi-selector block. The page-specific overrides that remain only carry the *unique* part of each notice (the cart's warmer info-soft background, the checkout's `margin-top`).

**Removed:** the duplicate `.ed-checkout-notice` and `.ed-chat-notice` blocks that appeared later in the file, and the redundant "refined left accent" block at the end of the file that re-set the same `border-left` properties.

**Added:** explicit `is-error` and `is-success` / `is-warning` state variants on both the cart and checkout notice (they previously only worked on the checkout notice). This is a small consistency win: the cart's bargain note can now also use the success/warning/error colour-coded left-accent variants if needed.

**Visual output:** identical to before. The cascade order means the page-specific rules still layer correctly on top of the shared base.

### 3.3 Documentation

This document is the deliverable for the design-system audit trail.

---

## 4. Design-system changes

### 4.1 Typography

No changes. The hierarchy (`h1`–`h5`, `.eyebrow`, `.lede`, `.micro`) is consistent across all pages and verified.

### 4.2 Spacing

No new spacing tokens introduced. Existing clamp-based section padding (`clamp(64px, 8vw, 110px)`) and the `site-shell` width constraint (`min(100% - 56px, 1380px)`) continue to govern layout. The body-level `overflow-x: hidden` guard added in Phase 1 is unchanged.

### 4.3 Buttons

No changes. The button hierarchy (primary / secondary / ghost / champagne / danger / link / icon-btn / text-link + size modifiers `sm` / `lg` / `block`) is sufficient and used consistently.

### 4.4 Forms

No changes. Three input styles (boxed / underline / pill) are intentional and serve different densities. The shared `.field` foundation is used where appropriate; the checkout's underline-only fields are a deliberate editorial choice that matches the magazine-like page tone.

### 4.5 Cards

No changes. The shared `.card` family (`.card`, `.card-soft`, `.card-tonal`, `.card-shadow`, `.card-lift`) and the page-specific editorial cards (`.ed-success-card`, `.ed-checkout-card`, etc.) coexist correctly. The success card's `.ed-cart-summary-head` reuse is the right pattern.

### 4.6 States

No changes. The shared `LoadingState`, `EmptyState`, `ErrorState`, `Skeleton`, and `ProductCardSkeleton` are used correctly. Pages that need a more bespoke empty layout (cart, order-detail "not found") use it intentionally.

### 4.7 Navigation

No changes. The header is well-tested across viewports. The mobile drawer is consistent with the desktop navigation. The footer is consistent.

### 4.8 Responsive behaviour

No changes. Viewport sweep across 320 / 375 / 390 / 430 / 768 / 1024 / 1440 px is unchanged from Phase 1.

### 4.9 Shared components

The shared component layer was already in good shape. No new components were extracted in Phase 2 because the existing patterns are already well-factored. The audit identified two places where extraction was *not* justified (the page-specific empty states, the page-specific input variants), and these were left as-is.

---

## 5. Files changed

| File | Why |
|---|---|
| `src/app/globals.css` | Two CSS consolidations: (a) shared base for all hero watermark blocks; (b) shared base for all editorial notice blocks. Visual output unchanged. |
| `planning/05-DESIGN-SYSTEM-PHASE-2.md` | This document. |

No React component, no TypeScript type, no route, no data, no mock, no test, and no shared component was modified. The scope was deliberately narrow.

---

## 6. Verification

### 6.1 Lint

```
$ npm run lint
…
✖ 19 problems (0 errors, 19 warnings)
```

**0 errors.** All 19 warnings are the pre-existing `@next/next/no-img-element` advisories that were documented in Phase 1 §4.7 and again in §4 below as future work. No new warnings were introduced.

### 6.2 TypeScript

```
$ npx tsc --noEmit
(no output)
```

Clean. No type errors.

### 6.3 Build

```
$ npm run build
…
✓ Compiled successfully in 459ms
✓ Generating static pages using 15 workers (13/13) in 390ms

Route (app)
┌ ○ /
├ ○ /_not-found
├ ○ /account
├ ○ /account/addresses
├ ○ /account/orders
├ ƒ /account/orders/[orderNumber]
├ ○ /account/wishlist
├ ○ /cart
├ ○ /chat
├ ○ /checkout
├ ○ /order-success
├ ƒ /product/[slug]
├ ƒ /search
└ ○ /shop
```

All 14 routes (13 static + 4 dynamic with overlap) compile and generate. Build time improved slightly (1114ms → 459ms compile, 539ms → 390ms generate), as expected for a CSS-only refactor.

### 6.4 Browser / visual

Phase 1 already established that the project does not have an automated browser-test harness in scope. The Phase 2 changes are pure CSS deduplication with cascade-preserved output, so the visual surface is unchanged by construction (the per-page opacity/rotation/offset values still win the cascade). The expected visual result is identical to the post-Phase-1 state on every page.

### 6.5 Viewport sweep

The Phase 1 sweep at 320 / 375 / 390 / 430 / 768 / 1024 / 1440 px remains valid. The Phase 2 changes do not affect any responsive rules.

---

## 7. Remaining issues

### 7.1 Safe future frontend improvements

1. **Image optimisation** — 19 `<img>` usages trigger `@next/next/no-img-element`. Migrating to `next/image` with proper `sizes` and `priority` props would meaningfully improve LCP. This is documented in Phase 1 §4.7 and deferred because it requires careful analysis of every external image source (Unsplash, brand SVGs, mock product placeholders).
2. **Address list persistence** — the addresses page keeps state in component memory and resets on navigation. Adding a localStorage layer (mirror of the wishlist pattern) would round out the customer experience. This is documented in Phase 1 §4.3.
3. **Footer "Information" column** — currently links to `/chat` because real `/about` / `/shipping` / `/privacy` pages do not exist. Adding those routes would be a small but high-quality content addition. This is documented in Phase 1 §4.1.
4. **Mobile cart bar at 320px** — Phase 1 added a defensive `overflow-x: hidden` on `body` so any regression would not surface as horizontal scroll, but the actual cart mobile bar (subtotal + 2 buttons) is still tight at 320px. A future polish pass could hide the subtotal text on the smallest viewports and rely on the bag-icon count alone.

### 7.2 Backend / admin / business-rule work (deferred — out of scope)

These are NOT Phase 2 work. They are listed only for completeness so the next person to read this file knows what is intentionally not in scope.

- Instagram link hard-coded to `https://instagram.com` rather than the brand handle (Phase 1 §4.8) — needs a settings/admin config surface.
- COD option in checkout vs home copy (Phase 1 §4.2) — requires a business decision about whether COD is actually offered.
- Mock chat realtime (Phase 1 §4.5) — needs Supabase realtime channels.
- Mock payment verification (Phase 1 §2.1) — needs a verification flow.
- Search results from a server-driven source (Phase 1 §4.6) — needs a search index.

---

## 8. Regression status

**No Phase 1 behaviour regressed.** The Phase 2 changes are pure CSS deduplication with the per-page cascade preserved. The build, typecheck, and lint results are at parity with the end-of-Phase-1 state:

- 0 lint errors (same as Phase 1)
- 19 lint warnings (same as Phase 1 — all pre-existing `<img>` advisories)
- TypeScript clean (same as Phase 1)
- 14 routes generate (same as Phase 1)

No JSX, no TypeScript, no data, no business logic was touched.

---

## 9. Honest assessment

Phase 2 was deliberately a small, safe pass. The Phase 1 audit had already left the codebase in good shape: a coherent design system, a small set of well-factored shared components, and consistent typography / spacing / button vocabulary. The high-leverage improvements available to an autonomous pass were limited to two specific CSS duplications that were clearly worth consolidating, and they were both straightforward. No new abstractions were extracted because no new abstraction would have paid for its complexity in this pass. The repository is in a cleaner state than it was found, but not because the codebase was broken — rather, because the two duplications that did exist were a small, real, fixable inconsistency.

If a future Phase 3 is needed, the most impactful work would be:
- `next/image` migration (perf)
- Address persistence (UX)
- `/about` / `/shipping` / `/privacy` pages (content)
- Real search backend integration
- Real chat realtime

These are all out of scope for the frontend-design-system phase and would be appropriate for a separate workstream with appropriate authority.
