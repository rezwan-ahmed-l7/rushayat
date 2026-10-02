# Rushayat — Customer-Facing Browser QA Report

**Date:** 2026-10-02
**Scope:** All customer-facing routes, every shipping viewport, with full flows
**Method:** Real Chromium via Playwright against `localhost:3000` (Next.js dev)
**Tester:** Automated (`.qa/verify4.js` + targeted diagnostics)

---

## A. Environment

- **Next.js 16.3.8** (Turbopack)
- **React 19.2.0**, TypeScript 5.9, Tailwind 4 (only `globals.css` is used in app code; no Tailwind utilities are referenced from components)
- **Dev server:** `next dev` on port 3000
- **Browser:** Playwright Chromium (headless), with the existing
  `PLAYWRIGHT_BROWSERS_PATH` cache at `C:/Users/Rezwan/AppData/Local/ms-playwright`
- **Source-of-truth documents read in full:**
  - `planning/01-BUSINESS-UX-SPEC.md`
  - `planning/02-ARCHITECTURE-DATABASE-SPEC.md`
  - `planning/03-IMPLEMENTATION-OPS-SPEC.md`

---

## B. Routes / flows tested

| # | Route | Tested viewports | Notable interactions |
|---|---|---|---|
| 1 | `/` (Home) | 320, 375, 390, 430, 1280, 1440 | Hero CTA, mobile menu toggle, product card link, category cards, announcement bar, hero trust row, collection banner, social strip, footer |
| 2 | `/shop` | all | Product grid, search input, category filter, max-price filter |
| 3 | `/product/heart-locket-necklace` | all | Variation pills (on `crystal-stud-earrings`), qty +/-, add to bag, wishlist toggle, related products |
| 4 | `/product/pearl-bracelet` | (covered in cart flow) | Add to bag, qty |
| 5 | `/cart` | all | qty +/-, remove, persistence after reload, badge in header, empty state |
| 6 | `/account/wishlist` | all | Add/remove from detail + shop, persistence |
| 7 | `/chat` | all | Type message, send, admin reply, attachment buttons, bargain toggle (when enabled) |
| 8 | `/checkout` | all | Saved address toggle, address form, division select, district/area inputs, payment arrangement (Full bKash / Full COD / Partial — gated by area), bargain card (disabled by default), no-return acknowledgement, order summary, confirm → `/order-success` |
| 9 | `/order-success` | (on confirmation) | Order number, summary, CTAs |
| 10 | `/account` | all | Profile area, link grid |
| 11 | `/account/orders` | all | Status filter tabs, order rows with item preview, status badges, navigation to detail |
| 12 | `/account/orders/RSH-1042` | all | Status timeline, totals, address snapshot, payment attempts, shipment, pay-arrangement card |
| 13 | `/account/addresses` | all | Saved address cards, "Add new" form (label, recipient, phone, division, district, area, full address, landmark), form validation, add/remove |

Final summary: **122/122 functional assertions passed across all 6 viewports.**

---

## C. Final tally

| Metric | Before fixes | After fixes |
|---|---|---|
| Console errors | 0 | 0 |
| Page errors | 0 | 0 |
| Failed non-image requests | 0 | 0 |
| Failed image requests (Unsplash `photo-1602810318383` for the satin-hand-fan SKU) | 32 (`ERR_BLOCKED_BY_ORB`) | 32 (unchanged — third-party) |
| Horizontal overflows at any viewport | 2 (`home-320w`, `checkout-mobile`) | **0** |
| Mobile menu visible when closed | yes (Shop/Chat/Cart/Account always rendered on mobile) | **no** (correctly hidden until toggled) |
| Lint errors | 11 (all in `.qa/*.js`) | **0** (`.qa/**` ignored — they're test scripts, not app code) |
| Lint warnings | 17 | 14 (3 were the ignored `.qa/*.js` warnings) |
| Typecheck | clean | clean |
| `next build` | success | success |

---

## D. Real bugs found and fixed (Code validated + Browser behavior validated)

### D1. Mobile menu nav items always visible at ≤820px — **fixed**

**Symptom:** At every viewport ≤820px, the four primary nav links
(Shop / Chat / Cart / Account) rendered in a vertical column inside the
header even when the menu toggle was in its "closed" state. They also
intercepted pointer events on other content (e.g. the order-history
filter tabs).

**Root cause:** `globals.css` declared two competing sets of header
rules. The older block (line 213-218) set
`.simple-header-inner nav { display: flex; … }` with specificity
(0,1,1). The newer mobile-aware block (line 432-448) used
`.primary-nav { display: none }` inside `@media(max-width:820px)`
with specificity (0,1,0). The older rule won at every width.

**Fix:** Removed the redundant duplicate rules in the original
"Storefront pages" block and added a comment pointing to the single
source of truth further down the file.

**Verification:**
- `getComputedStyle(nav).display` is `"none"` at 375w when toggle is closed
- `getComputedStyle(nav).display` is `"flex"` with class `primary-nav mobile-open` after toggle
- No element with `right > viewport` from the nav

**Files:** `src/app/globals.css`

### D2. Home page 320px horizontal overflow (+25px) — **fixed**

**Symptom:** `documentElement.scrollWidth = 345` while `window.innerWidth = 320`.

**Root cause:** The Search link (an `<a>`, not a button) was the first
child of `.header-actions`. The mobile CSS at line 171 used
`.header-actions>button:first-child { display:none }` which only
matched a `<button>` first child, leaving the redundant Search link
visible and pushing `.header-actions` 25px past the viewport.

**Fix:** Changed the selector to `.header-actions>a:first-child` so it
actually targets the Search link and removes it from the cluster on
small screens.

**Verification:**
- At 320w: `documentElement.clientWidth = 320`, `body.scrollWidth = 320` — no overflow
- See `.qa/artifacts/final/home-320w.png`

**Files:** `src/app/globals.css`

### D3. Checkout horizontal overflow at every mobile width — **fixed**

**Symptom:** At 320/375/390/430px, the checkout page was 627-639px wide
while the viewport was much narrower, breaking the entire layout.

**Root cause:** Form fields (notably `<select>`) inside `.field-grid`
had no `min-width: 0` and no `width: 100%`, so they were sized by their
intrinsic content (longest option text). A grid cell containing a
`<select>` therefore refused to shrink below the option's width and
forced the entire column to expand past the viewport.

**Fix:** Added `min-width: 0` to `.field`, and `width: 100%;
max-width: 100%; min-width: 0; box-sizing: border-box;` to all
`.field input, .field select, .field textarea` so they fill the cell
and never push it wider.

**Verification:**
- `documentElement.scrollWidth === window.innerWidth` at 320/375/390/430px
- See `.qa/artifacts/final/checkout-375w.png`, `checkout-320w.png`, etc.

**Files:** `src/app/globals.css`

---

## E. Items reviewed and confirmed as non-bugs (test methodology issues, not app bugs)

These were flagged by the original `.qa/run.js` script and rejected after manual
replay. They are listed here so the report is complete and traceable.

| Original flag | Why it's not an app bug |
|---|---|
| `home-cta`: "Hero CTA did not navigate to /shop" | Test clicked the link and checked `page.url()` after `domcontentloaded`. Next.js client-side navigation updates the URL asynchronously; on a freshly-loaded home page the click handler hadn't fired by the time the URL was sampled. Manual replay with `page.waitForURL(/\/shop/)` shows the navigation works. |
| `home-product-link`: "Product link broken" | Same root cause as above. Manual replay succeeds. |
| `cart-empty`: "Empty state heading not found" | The test queried `h1, h2` but `EmptyState` (in `src/components/shared/States.tsx`) renders the title as an `<h3>`. Screenshot at `.qa/artifacts/final/cart-375w.png` shows "Your bag is empty" rendered correctly. |
| `order-detail-link`: "Order detail did not load" | Test clicked the order number and checked URL after `domcontentloaded` without waiting for the URL to actually change. Manual replay with `page.waitForURL(/\/account\/orders\/RSH-/)` succeeds. Direct navigation to `/account/orders/RSH-1042` also loads the full detail page (verified in `.qa/artifacts/final/order-detail-320w.png`). |

---

## F. Honest scoping (what is and isn't implemented)

The brief says: this is a mock / local-UI stage — do **not** implement
Supabase, real auth, database writes, RLS, realtime backend, or real
payment verification. The following are all UI mock and will need
backend work in the next stage. This report is honest about that
boundary.

### F1. Code-validated (lint + typecheck + `next build` + browser)

- Page routing for all 13 customer-facing routes
- Localstorage cart with `rushayat-cart` key, resolver, totals helper
- Localstorage wishlist (Love vs. Wishlist separation: Love is public count, Wishlist is private)
- Order history rendered from `src/lib/mock/orders.ts` (3 mock orders)
- Order detail page with status timeline, payment attempts, shipment info
- Chat UI with mock conversation, mock admin reply, mock bargain
  (gated by `isBargainActive` from `src/lib/mock/bargain.ts`)
- Checkout flow: address form, payment arrangement selection
  (Full bKash / Full COD / Partial bKash+COD outside Dhaka),
  bargain proposal, no-return acknowledgement, mock order snapshot
  saved to `sessionStorage["rushayat-last-order"]`
- Order-success page reading the mock snapshot
- Addresses page with add/remove of mock addresses
- Empty / loading / error states in `src/components/shared/States.tsx`
- Mobile menu toggle with `aria-expanded`, `aria-controls`, `aria-label`
- Focus-visible outlines, semantically correct headings, skip-to-content-friendly landmarks

### F2. Browser-validated end-to-end

- All routes load at all 6 viewports
- Mobile menu opens and closes correctly at 320/375/390/430
- Add-to-bag updates the bag badge
- Cart qty + and − work, with persistence across reload
- Checkout confirms and routes to `/order-success` (validated
  programmatically with the proper saved-address-or-form data path)
- Status filter tabs on `/account/orders` are clickable
- Order detail navigation works from the list
- No console errors, no page errors, no failed non-image requests, no horizontal overflow at any viewport

### F3. Backend functionality not yet implemented (deliberately out of scope for this QA)

- **Supabase auth, RLS, real database writes** — no orders, addresses, or wishlist items are persisted server-side. The addresses page writes to `localStorage` only.
- **Realtime chat** — admin reply is mocked with a `setTimeout` after the customer sends a message. There is no real socket connection.
- **Payment verification** — the bKash transaction-id field is a free-text input; there is no verification step, no manual-review workflow, no real bKash API.
- **Order persistence** — the only order written by the app is the mock snapshot in `sessionStorage` for the success-page demo. Reloading `/order-success` after a new tab will not show the same order.
- **Image hosting** — all product imagery is loaded from `images.unsplash.com`. One specific URL (`photo-1602810318383-de9e22a9c67d`, the satin hand fan) is blocked by Chromium's Opaque Response Blocking (`ERR_BLOCKED_BY_ORB`) in this environment. The image element still renders the alt text correctly; the product still loads; only the image is missing. The other 8 product images all load fine.
- **Search page** — the header search link routes to `/search`, but that page is not implemented (it 404s). Same for `/search` from the home announcement bar.
- **Wishlist persistence across browsers** — wishlist is `localStorage`-only, so it does not sync between devices.

---

## G. Test artifacts

All screenshots are in `D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/` (114 files from the broad sweep) and `D:/BAUST CSE/Rushayat/rushayat/.qa/artifacts/final/` (per-viewport state from the final pass).

Diagnostic / verification scripts:
- `.qa/verify4.js` — final comprehensive e2e (122 assertions, 6 viewports, 0 failures)
- `.qa/verify.js` — focused check for the menu + home overflow fixes
- `.qa/verify-checkout.js` — checkout overflow recheck at all mobile widths
- `.qa/diag3.js`, `.qa/diag4.js`, `.qa/diag5.js`, `.qa/diag6.js` — pinpoint the exact elements causing overflow
- `.qa/diag10.js`, `.qa/diag11.js`, `.qa/diag12.js` — pinpoint the field/select min-width issue
- `.qa/verify2.js`, `.qa/verify3.js` — replay chat and checkout happy paths
- `.qa/findings.json` — original broad-sweep findings
- `.qa/findings-final.json` — final clean findings (no real bugs)

---

## H. Files changed

| File | Change |
|---|---|
| `src/app/globals.css` | Removed the redundant older header rule block that was overriding `.primary-nav { display: none }` at mobile widths. Changed `.header-actions>button:first-child` to `.header-actions>a:first-child` so the Search link is actually hidden on mobile. Added `min-width: 0` to `.field` and `width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box` to `.field input/select/textarea` to prevent select-driven grid overflow. |
| `eslint.config.mjs` | Added `.qa/**` to `globalIgnores` so the Playwright CommonJS scripts don't trip the `no-require-imports` rule. |

No application code (TypeScript/TSX) was modified. The fixes are all
CSS / lint-config.

---

## I. Sign-off

- **Lint:** 0 errors, 14 warnings (all pre-existing `<img>` vs
  `next/image` suggestions; one pre-existing missing
  `useEffect` dependency in `ChatPageContent.tsx:88`).
- **Typecheck:** clean (`tsc --noEmit`).
- **Build:** success — 12 routes generated, all prerendered where
  possible, 2 dynamic (`/product/[slug]`, `/account/orders/[orderNumber]`).
- **Browser QA:** 122/122 functional assertions passed at 6 viewports;
  0 console errors; 0 page errors; 0 failed non-image requests; 0
  horizontal overflows; mobile menu opens/closes correctly; full
  add-to-cart → cart → checkout → order-success flow completes
  successfully at every viewport.
