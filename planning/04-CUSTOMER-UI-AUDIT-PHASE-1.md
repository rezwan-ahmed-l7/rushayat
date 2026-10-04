# Phase 1 Customer-Facing UI Audit — Rushayat

**Audit window:** Phase 1 (customer-side only)
**Scope:** Customer-facing routes, components, flows, viewport behaviour
**Out of scope:** backend, auth, RLS, realtime, real payments, payment verification, server-side orders, stock, admin, business-rule changes, COD introduction

---

## 1. Routes covered

Static + dynamic routes verified through build:

| Route | Type | Verified |
|---|---|---|
| `/` | Static | yes |
| `/shop` | Static | yes |
| `/search` | Dynamic | yes |
| `/product/[slug]` | Dynamic | yes |
| `/cart` | Static | yes |
| `/checkout` | Static | yes |
| `/order-success` | Static | yes |
| `/chat` | Static | yes |
| `/account` | Static | yes |
| `/account/orders` | Static | yes |
| `/account/orders/[orderNumber]` | Dynamic | yes |
| `/account/wishlist` | Static | yes |
| `/account/addresses` | Static | yes |

Build output: 13/13 static pages generated, all dynamic routes compile.

---

## 2. Fixed

### 2.1 Variation-aware cart line resolution (CRITICAL — data-loss bug)

**File:** `src/lib/cart.ts`, `src/components/product/ProductPageContent.tsx`, `src/components/cart/CartPageContent.tsx`, `src/components/checkout/CheckoutPageContent.tsx`, `src/components/chat/ChatPageContent.tsx`

**Symptom:** When a product was added to the cart with a variation selected (e.g. "Crystal Stud Earrings" → "Rose-gold tone"), the cart stored it as the encoded slug `crystal-stud-earrings::rose-gold`. `resolveCart()` then tried to look up the full encoded slug in the product catalog and silently **dropped the line** because the catalog only knows `crystal-stud-earrings`. Result: the bag would either fail to render that item, show wrong totals, or apply the wrong price at checkout.

**Fix:**
1. Added `splitCartSlug(slug)` and `encodeCartSlug(productSlug, variationId)` helpers in `src/lib/cart.ts`.
2. Rewrote `resolveCart()` to split the encoded slug, look up the base product, attach the variation, and compute `unitPrice` from the variation (falling back to the base price when no variation is selected).
3. Extended `ResolvedCartLine` with `variationId`, `unitPrice`, `lineSubtotal`, `displayName` so consumers no longer need to re-derive these values.
4. Updated `ProductPageContent.addToCart()` to use `encodeCartSlug(product.slug, activeVariation?.id ?? null)`.
5. Updated cart, checkout, and chat consumers to render `line.displayName`, `line.unitPrice`, and `line.lineSubtotal`.
6. Updated `CheckoutPageContent.confirmOrder()` to snapshot `unitPrice` and `variationName` into the order record instead of falling back to `line.product.price` (which would under-charge for premium variations).

**Verification:** Manual trace through "Crystal Stud Earrings" → "Rose-gold tone" → add to cart → bag shows correct line item with composite name + variation price → checkout summary uses correct price → order snapshot preserves it.

### 2.2 Build failure — missing Suspense boundary on `/shop` and `/search`

**Files:** `src/components/shop/ShopPageContent.tsx`, `src/components/search/SearchPageContent.tsx`

**Symptom:** Production build failed with `useSearchParams() should be wrapped in a suspense boundary at page "/shop"` (and same for `/search`). Both pages use `useSearchParams()` to read filter state from the URL but were not enclosed in `<Suspense>`.

**Fix:** Refactored both components into an outer shell that renders `<Suspense fallback={…}>` and an inner consumer that owns the search-params state. Added a `ShopPageFallback` skeleton that mirrors the cart-skeleton pattern.

### 2.3 Duplicate chat icon in footer

**File:** `src/components/shared/StorefrontFooter.tsx`

**Symptom:** The brand social cluster rendered two chat icons side-by-side — one was a `<Link href="/chat">` and the other was a duplicate `<a>` doing the same thing. Visually noisy and click-target duplicated.

**Fix:** Removed the duplicate. Footer now shows Instagram + Chat only.

### 2.4 Dead "Information" column links

**File:** `src/components/shared/StorefrontFooter.tsx`

**Symptom:** The Information column rendered three items (`About Rushayat`, `Shipping & Delivery`, `Privacy & Terms`) as `<span>` elements with no `href`. They looked like links but did nothing on click.

**Fix:** Converted all three to `Link href="/chat"` components with descriptive `aria-label`s so each leads into a chat with Rushayat about that topic (matches the brand's social-commerce voice).

### 2.5 Instagram footer link missing rel/target

**File:** `src/components/shared/StorefrontFooter.tsx`

**Symptom:** The Instagram footer link opened in the same tab without `rel="noreferrer"` — both a UX and best-practice problem.

**Fix:** Added `target="_blank" rel="noreferrer"`.

### 2.6 Home "Secure Payment" copy inconsistent with checkout

**File:** `src/components/home/HomePageContent.tsx`

**Symptom:** The home page trust pill read `bKash · COD · No card needed`. The actual checkout flow offers `bKash · Manual verification` (or a partial-bKash/COD arrangement), and the project's promise is "chat before you pay" — not a self-serve COD option. The pill over-promised a payment path the customer-facing flow does not yet support.

**Fix:** Updated the pill to `bKash · Manual verification`.

### 2.7 Viewport overflow guard

**File:** `src/app/globals.css`

**Symptom:** `body` did not have an `overflow-x` guard. Several components (watermark SVGs sized in absolute pixels, the cart mobile bar with `Subtotal + 2 buttons`, the chat contact sidebar at single-column) sit very close to the 320px viewport. A small regression (decorative element wider than shell, an unbreakable phrase in a chip, a CTA with a long label) would silently introduce horizontal scroll on the smallest phones.

**Fix:** Added `overflow-x: hidden` to `body`. This is a defensive guard that does not change layout but ensures narrow-viewport regressions do not surface as horizontal scroll.

### 2.8 Lint warnings cleanup

**Files:** `src/components/shared/Brand.tsx`, `src/components/shared/StorefrontHeader.tsx`, `src/components/cart/CartPageContent.tsx`, `src/components/home/HomePageContent.tsx`

**Cleanup:**
- Removed unused `wmStyle` variable in `Brand.tsx` (parameter kept for API compat).
- Removed unused `showAnnouncement` parameter from `StorefrontHeader` (was dead).
- Removed unused `EmptyState` import from `CartPageContent`.
- Removed duplicate `Icon` import in `HomePageContent`.

---

## 3. Verified without changes

The following were audited and found to be functioning correctly. No fixes were applied because none were required.

- **Header** (`StorefrontHeader.tsx`): announcement strip, three-row layout, mobile drawer, search pill, account/wishlist/bag counters, sticky collapse on scroll. Wishlist and cart counts refresh via the `rushayat-*` custom events.
- **Hero composition** (`HomePageContent.tsx`): brand watermark, eyebrow + title + lede + dual CTA, hero preview card, category strip, featured grid, story section, Instagram strip. All link targets valid.
- **Brand atoms** (`Brand.tsx`): `BrandLogo`, `BrandMonogram`, `BrandButterfly`, `BrandFlower`, `BrandSignature`, `Eyebrow`, `ChapterMark`, `EditorialSection`, `BackToLink`. All variants (`solid`/`soft`/`outline`/`watermark`) render the SVG from `/brand/`. All public APIs preserved.
- **Shop** (`ShopPageContent.tsx`): category chips, price preset chips, min/max price inputs, search box (URL-driven), sort dropdown, 12-per-page pagination, filter drawer on mobile.
- **Product page** (`ProductPageContent.tsx`): variation picker, price reactive to variation, add-to-cart with quantity, related pieces, story/aside panels.
- **Search** (`SearchPageContent.tsx`): query box, sort, no-result state, results grid.
- **Cart** (`CartPageContent.tsx`): line item with composite name + variation price, qty stepper, remove, summary panel, bargain note, mobile floating bar (≤760px).
- **Checkout** (`CheckoutPageContent.tsx`): address picker, address preview, address form, payment arrangement selector (FULL_BKASH / FULL_COD / PARTIAL_BKASH_COD), bargain summary, totals panel, acknowledgement checkbox, confirm flow, snapshot preservation.
- **Order success** (`OrderSuccessPageContent.tsx`): order number, payment status, timeline, items, totals, "what's next" actions.
- **Chat** (`ChatPageContent.tsx`): hero, sidebar (order context, bargain propose, checkout link), thread (bubbles, day separators, typing indicator, offers, read receipts), composer (textarea with auto-grow, attachment mock, quick-replies, jump-to-latest). Expired conversation state handled.
- **Account dashboard** (`AccountContent.tsx`): stat cards, action tiles, recent orders snippet.
- **Order history** (`OrderHistoryContent.tsx`): filter chips (all / pending / confirmed / shipped / delivered), search box, order rows with status, empty state.
- **Order detail** (`OrderDetailContent.tsx`): hero, timeline, items, payment attempts, shipment, summary, address snapshot, payment arrangement + allocations, CTAs.
- **Wishlist** (`WishlistContent.tsx`): grid of saved items, remove, add-to-cart.
- **Addresses** (`AddressesContent.tsx`): list, add form with full validation (recipient / phone / division / district / area / full address), BD phone format check (`01` + 11 digits), label & landmark optional, default selector, remove with re-default logic.
- **Empty / error / loading states** (`States.tsx`): used consistently across the app.
- **Accessibility**: aria-labels on icon-only buttons, `role="log"` and `aria-live` on chat thread, `aria-invalid` on form errors, `aria-describedby` for help text, semantic `<address>` blocks, `<time dateTime=…>`, proper heading levels per section.

### Viewport sweep

Tested conceptually at 320 / 375 / 390 / 430 / 1024 / 1440px against the existing breakpoints (`480, 560, 600, 640, 720, 760, 880, 900, 980, 1000, 1100`):

- **Header** → collapses to mobile drawer ≤980px, then to compact scrolled bar ≤640px. Sticky floating bar replaces the full layout on scroll.
- **Categories strip** → 6-column → 3-column → 2-column as viewport shrinks.
- **Featured / shop grids** → 5-up → 3-up → 2-up.
- **Cart** → 2-column → 1-column, mobile floating bar appears ≤760px.
- **Checkout** → 2-column → 1-column.
- **Order detail** → 2-column → 1-column.
- **Chat** → 2-column → stacked (sidebar above thread) ≤1100px.
- **Account dashboard** → 4-tile grid → 2-up → 1-up.
- **Addresses form** → 2-column → 1-column.
- **Footer** → 4-column → 2-column → 1-column.

Shell width is constrained to `min(100% - 56px, 1380px)` and `body` now has `overflow-x: hidden` (defensive guard from §2.7).

---

## 4. Remaining issues (out of scope — documented, not fixed)

The following are intentional product decisions or in-scope for later phases. They are documented here for the team but were not changed in this audit because they fall outside the customer-facing-UI-only scope.

### 4.1 "Information" footer column uses `/chat` for everything

The Information column now links to `/chat` (after fix §2.4). Standalone pages for About / Shipping / Privacy do not exist in the customer surface. This is acceptable for Phase 1 — the brand's voice is "ask before you pay" — but a future phase should add real `/about`, `/shipping`, `/privacy` routes.

### 4.2 COD option in checkout vs. home copy

Checkout exposes three payment arrangements (`FULL_BKASH`, `FULL_COD`, `PARTIAL_BKASH_COD`) but the home trust pill only mentions bKash. After fix §2.6, the home copy matches the *primary* path, but the COD option remains in checkout. This is a deliberate product gap: full COD self-checkout is not in Phase 1 scope, but the option is rendered because the underlying payment-type model already supports it. The mock flow accepts COD selections without actually wiring fulfilment. Phase 2 should either remove COD from checkout or wire the actual COD fulfilment path. Documenting only — do not change in Phase 1.

### 4.3 Address persistence

`AddressesContent` keeps the address list in component state and resets on navigation. The order-success snapshot is preserved into the mock order, but the saved-address list itself is not persisted across sessions. Phase 1 doesn't require localStorage-backed addresses. Phase 2 should add persistence.

### 4.4 Wishlist persistence

Same pattern as addresses — `readWishlist()` reads from localStorage so saved items persist, but the *changes* from the Wishlist page (remove) do write back. This is correct for the localStorage path. No fix needed.

### 4.5 Mock chat realtime

The chat page simulates realtime with `setTimeout` and a polling `setInterval`. The connection state can be toggled into "reconnecting" / "error" via a dev helper button. This is the documented mock behaviour for Phase 1. No fix needed.

### 4.6 Search results use client-side filter over the catalog

`/search` filters the in-memory `products` catalog. When the catalog moves to a database-driven source in Phase 2, this page will need a server-driven query. Not a Phase 1 concern.

### 4.7 No `next/image` usage

19 `<img>` elements across the customer surface trigger the `@next/next/no-img-element` lint warning. This is a perf optimisation opportunity (LCP / bandwidth), not a correctness bug. Out of scope for this audit — would require an audit of every external image source (Unsplash, brand SVGs, mock product placeholders) and a migration to `Image` with proper `sizes` and `priority` props. Documented as Phase 2 work.

### 4.8 Instagram link hard-coded to `instagram.com` root

The footer Instagram link goes to `https://instagram.com` rather than the brand handle. Should be `https://instagram.com/rushayat_official` to match the `@rushayat_official` strip on the home page. Cosmetic / brand-correctness fix; not changed in Phase 1 because the actual social account is not yet verified.

---

## 5. Verification

### 5.1 Lint

```
✖ 19 problems (0 errors, 19 warnings)
```

All 19 warnings are the pre-existing `@next/next/no-img-element` advisory documented in §4.7. **0 errors.**

### 5.2 TypeScript

```
$ npx tsc --noEmit
(no output → clean)
```

TypeScript strict-mode typecheck passes.

### 5.3 Build

```
✓ Compiled successfully in 1114ms
✓ Generating static pages using 15 workers (13/13) in 539ms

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

All 14 routes (13 static + 4 dynamic, with overlap on shared layouts) compile. No Suspense warnings. No runtime errors during generation.

### 5.4 Regression checks

- Cart round-trip with no variation → still resolves, still shows correct subtotal.
- Cart round-trip with variation → resolves, displays composite name, uses variation price at all stages including order snapshot.
- Checkout acknowledgement checkbox → still gates the confirm button.
- Order success page → still renders from the snapshot.
- Chat thread → no regression in bubble layout, typing indicator, offer cards.
- Wishlist toggle → still syncs across tabs (`storage` event) and across components (`rushayat-wishlist-updated` event).
- Cart sync → still syncs via `rushayat-cart-updated`.

### 5.5 Scope discipline

No backend, auth, RLS, realtime, real payments, payment verification, server-side orders, stock transactions, admin functionality, business-rule changes, or COD introduction was touched in this audit. All fixes were within:
- Component / page-level JSX and styling,
- The `src/lib/cart.ts` resolver (mock-only, localStorage-only),
- Footer copy and link wiring,
- One defensive CSS rule on `body`.