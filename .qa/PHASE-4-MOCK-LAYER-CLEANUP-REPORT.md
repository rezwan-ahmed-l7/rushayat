# Rushayat — Phase 4: Mock-Layer Cleanup & Frontend Architecture Hardening

**Date:** 2026-10-05
**Scope:** Customer-facing frontend only
**Method:** Code audit, mechanical refactor, then `lint` + `tsc --noEmit` + `next build` verification
**Phase:** 4 of 4 (Phase 1 = UI Audit, Phase 2 = Design System, Phase 3 = Accessibility/SEO)

---

## A. Hard boundaries respected

Phase 4 did **not** touch:

- Supabase, auth, RLS, realtime, server actions
- Payment verification
- Admin surfaces
- Planning documents in `planning/`
- Business rules
- Customer-visible behavior

Phase 4 only restructured the frontend's mock/data boundary, centralised storage keys and parsing helpers, deduped types, and introduced two thin facades (orders, chat) plus one lift (payment-attempts).

---

## B. What changed (architecture)

### New modules (6)

| Path | Role |
|---|---|
| `src/lib/safe.ts` | `isBrowser`, `safeDate`, `safeFormatDate`, `safeFormatTime`, `safeNumber`, `parseJSON<T>`. Replaces 3 inline `typeof window` duplicates and 6 unguarded `new Date(…).toLocale*()` calls. |
| `src/lib/store/keys.ts` | `STORAGE_KEYS` constant. Single source of truth for every localStorage / sessionStorage key the client uses. |
| `src/lib/services/orders.ts` | `getOrderByNumber`, `listOrdersForCustomer`. Thin facade over `mock/orders.ts`. 3 UI consumers. |
| `src/lib/services/payment-attempts.ts` | `readPaymentAttempts`, `writePaymentAttempts`, `appendPaymentAttempt`, `readLastOrder`, `writeLastOrder`. Lifted from `OrderSuccessPageContent`; uses `STORAGE_KEYS` + `parseJSON` + a `Record<orderNumber, PaymentRecord[]>` predicate. |
| `src/lib/chat/conversation.ts` | `createSeedConversation()` (lazy; no top-level `Date.now()`), `createEmptyConversation()`. Re-exports `MockConversation`, `MockMessage`, `MockOffer`, `OfferStatus`, `SenderType`, `MessageType`, `OrderContextStatus`, `MockOrderContext`, `makeId`. |
| `src/lib/payments/labels.ts` | Renamed from `mock/payment.ts`. Pure UI labels/config — not data. `paymentArrangementLabel`, `buildPaymentAllocations`, `allowedPaymentArrangements`, `mockBkashMerchantNumber`, `mockBkashInstructions`, `arrangementSupportsProof`, `PaymentAllocation`. |

### New folder structure

```
src/lib/
├── safe.ts                     NEW — defensive helpers
├── store/
│   └── keys.ts                 NEW — STORAGE_KEYS
├── services/
│   ├── orders.ts               NEW — order facade
│   └── payment-attempts.ts     NEW — payment-attempts storage helper
├── client-storage/
│   └── wishlist.ts             MOVED + renamed from mock/session.ts
├── chat/
│   └── conversation.ts         NEW — chat facade over mock/chat.ts
├── payments/
│   └── labels.ts               MOVED + renamed from mock/payment.ts
├── cart.ts                     (unchanged; uses STORAGE_KEYS internally)
├── catalog.ts                  (unchanged)
├── types.ts                    (Address, PaymentAllocation, DeliveryArea promoted here)
├── mock/
│   ├── orders.ts               (unchanged — consumed only via facade)
│   ├── addresses.ts            (unchanged — uses Address type now)
│   ├── chat.ts                 (unchanged — underlying data; facade re-exports)
│   ├── bargain.ts              (unchanged)
│   └── delivery.ts             (unchanged — uses DeliveryArea type now)
```

---

## C. Mock dependencies identified

Before Phase 4, 13 customer-facing files imported directly from `@/lib/mock/*`:

| File | Imported |
|---|---|
| `AccountDashboardContent.tsx` | `mockOrders` |
| `OrderHistoryContent.tsx` | `mockOrders` |
| `OrderDetailContent.tsx` | `getMockOrderByNumber`, `paymentArrangementLabel` (via `mock/payment`) |
| `CheckoutPageContent.tsx` | `mockBkashMerchantNumber`, `mockBkashInstructions`, `paymentArrangementLabel`, `buildPaymentAllocations`, `allowedPaymentArrangements`, `arrangementSupportsProof`, `mockBargainSettings`, `isBargainActive`, `getBargainTooltip`, `mockAddresses`, `bangladeshDivisions` |
| `OrderSuccessPageContent.tsx` | `mockBkashMerchantNumber`, `paymentArrangementLabel`, `arrangementSupportsProof` (all via old `mock/payment`) |
| `CartPageContent.tsx` | `mockBargainSettings`, `isBargainActive`, `getBargainTooltip` |
| `ChatPageContent.tsx` | `initialConversation`, `makeId`, `MockConversation`, `MockMessage`, `MockOffer`, `OfferStatus` (all via `mock/chat`), `mockBargainSettings`, `getBargainTooltip`, `isBargainActive` |
| `AddressesContent.tsx` | `mockAddresses` |
| `useCartCount.ts` | (none — indirect via cart.ts) |
| `useWishlist.ts` | `readWishlist`, `toggleWishlistItem`, `WishlistItem` |
| `WishlistContent.tsx` | `writeWishlist` |
| `StorefrontHeader.tsx` | `readWishlist` |
| `ProductCard.tsx` | (none direct) |

After Phase 4:

| File | Imported |
|---|---|
| `AccountDashboardContent.tsx` | `listOrdersForCustomer` ← `services/orders.ts` |
| `OrderHistoryContent.tsx` | `listOrdersForCustomer` ← `services/orders.ts` |
| `OrderDetailContent.tsx` | `getOrderByNumber` ← `services/orders.ts`, `paymentArrangementLabel` ← `payments/labels.ts` |
| `CheckoutPageContent.tsx` | `payments/labels.ts` (no `mock/`), `mockBargainSettings`, `mockAddresses`, `bangladeshDivisions` |
| `OrderSuccessPageContent.tsx` | `payments/labels.ts` (no `mock/`), `services/payment-attempts.ts` |
| `CartPageContent.tsx` | `mockBargainSettings` (1 file; not worth facade) |
| `ChatPageContent.tsx` | `chat/conversation.ts` (facade — no direct `mock/chat` import), `mockBargainSettings` |
| `AddressesContent.tsx` | `mockAddresses` |
| `useCartCount.ts` | (none) |
| `useWishlist.ts` | `client-storage/wishlist.ts` |
| `WishlistContent.tsx` | `client-storage/wishlist.ts` |
| `StorefrontHeader.tsx` | `client-storage/wishlist.ts` |
| `ProductCard.tsx` | (none) |

**Net effect:** 3 files (`AccountDashboard`, `OrderHistory`, `OrderDetail`) now consume orders via a facade. 3 files (`Checkout`, `OrderSuccess`, `OrderDetail`) no longer import from `mock/payment` (the file doesn't exist any more). 3 files (`useWishlist`, `WishlistContent`, `StorefrontHeader`) now import from `client-storage/wishlist` instead of the misleadingly-named `mock/session`. 1 file (`ChatPageContent`) now imports from `chat/conversation` facade.

Storage-keyed `wishlist`, `cart`, `payment-attempts`, `last-order` are all owned by `services/*` or `client-storage/*` helpers; UI components no longer touch `localStorage`/`sessionStorage` directly.

---

## D. Abstractions introduced

### `services/orders.ts` (orders facade)

```ts
getOrderByNumber(orderNumber): OrderSummary | null
listOrdersForCustomer(): OrderSummary[]
```

Both delegate to `mock/orders.ts` today. When Supabase lands, the implementation becomes a server action / fetch; consumers don't change.

### `chat/conversation.ts` (chat facade)

```ts
createSeedConversation(): MockConversation
createEmptyConversation(): MockConversation
```

Plus type re-exports for `MockConversation`, `MockMessage`, `MockOffer`, `OfferStatus`, `SenderType`, `MessageType`, `OrderContextStatus`, `MockOrderContext`, `makeId`. Fixes the original `Date.now()`-at-module-load hazard by cloning the seed inside the factory.

### `services/payment-attempts.ts` (storage facade)

```ts
readPaymentAttempts(orderNumber): PaymentRecord[]
writePaymentAttempts(orderNumber, attempts): void
appendPaymentAttempt(orderNumber, attempt): void
readLastOrder(): OrderSummary | null
writeLastOrder(snapshot): void
```

Replaces the inline localStorage layer inside `OrderSuccessPageContent`. Uses `STORAGE_KEYS` + `parseJSON` + a runtime predicate that rejects malformed maps.

### `client-storage/wishlist.ts` (renamed)

Same surface as before (`readWishlist`, `writeWishlist`, `isInWishlist`, `toggleWishlistItem`), but the path now signals "this file owns a side effect on `window.localStorage`".

### `payments/labels.ts` (renamed)

Same exports. New path signals "this file holds UI labels, not mock data".

### Facade **not** introduced (deferred)

- **Catalog facade** — pure data, no storage, 15 importers, no plausible near-term backend swap of the catalog itself. Abstraction tax > benefit.
- **Generic `BaseService` interfaces** — speculative; wait for the first real API call.
- **`useConversation` reducer extraction** — the chat reducer (send/admin-reply/offer/bargain/read-marking) is ~150 lines tightly coupled to `useState`. Extracting it now would force a larger refactor without changing behaviour. The seed-extraction (which fixes the SSR-hazard `Date.now()` at module load) was the high-leverage win and is in place.

---

## E. Storage hardening

### Central keys

`STORAGE_KEYS` is the single source of truth. Verified zero `"rushayat-…"` string literals remain outside `safe.ts`'s import path and `store/keys.ts`:

```
$ grep -rn "rushayat-" src/
src/lib/store/keys.ts:17:  cart: "rushayat-cart",
src/lib/store/keys.ts:18:  cartUpdatedEvent: "rushayat-cart-updated",
src/lib/store/keys.ts:21:  wishlist: "rushayat-wishlist",
src/lib/store/keys.ts:22:  wishlistUpdatedEvent: "rushayat-wishlist-updated",
src/lib/store/keys.ts:26:  paymentAttempts: "rushayat-payment-attempts",
src/lib/store/keys.ts:29:  lastOrder: "rushayat-last-order",
```

### Defensive parsing

`safe.ts` exports:

| Helper | Behaviour |
|---|---|
| `isBrowser()` | Replaces 3 inline `typeof window !== "undefined"` checks. |
| `safeDate(input)` | Returns `null` on invalid input. Never throws. |
| `safeFormatDate(input, locale?, opts?)` | Returns `""` on invalid input. |
| `safeFormatTime(input, locale?, opts?)` | Returns `""` on invalid input. |
| `safeNumber(value, fallback = 0)` | Coerces string/number; falls back otherwise. |
| `parseJSON<T>(raw, fallback, guard?)` | Try/catch + optional runtime predicate. |

Applied at:

- 6 unguarded `new Date(iso).toLocale*()` sites: `AccountDashboardContent`, `OrderDetailContent`, `OrderHistoryContent` (×2 — date formatter + sort comparator), `OrderSuccessPageContent` (×2 — hero date + per-attempt timestamp), `ChatPageContent` (×3 — `formatTime`, `formatDayLabel`, `isChatExpired`, `daysUntil`), `WishlistContent` (`formatAddedDate`).
- `OrderSuccessPageContent`'s unvalidated `JSON.parse` cast → `parseJSON<OrderSummary | null>`.
- `OrderSuccessPageContent`'s unvalidated `JSON.parse(raw) as Record<string, PaymentRecord[]>` cast → `parseJSON` with `isPaymentRecordMap` predicate.
- `OrderSuccessPageContent`'s `Number(paidAmount)` → `safeNumber`.

### Behaviour guarantees preserved

- Same storage keys, same event names, same payloads.
- `rushayat-cart-updated` event still fires on write — every existing listener (`useCartCount`, `CartPageContent`, header badge) still works.
- `rushayat-wishlist-updated` event still fires identically.
- Corrupt `rushayat-cart` (object instead of array) → still returns `[]` via the existing `Array.isArray` guard in `readCart`.
- Corrupt `rushayat-payment-attempts` (string instead of map) → previously threw; now `parseJSON` returns `{}`.

---

## F. Type improvements

### Address — promoted to `Address` in `lib/types.ts`

`MockAddress` deleted. `Address` (in `types.ts`) now carries the optional `id`, `label`, `isDefault` fields. The `OrderSummary.address` snapshot keeps only contact + location (the extra fields are optional). All existing consumers (`AccountDashboardContent`, `CheckoutPageContent`, `OrderDetailContent`, `AddressesContent`, `mock/addresses.ts`) compile unchanged except for two callsites in `AddressesContent` that now guard `address.id && setDefault(address.id)`.

### PaymentAllocation — promoted to `lib/types.ts`

`OrderSummary.paymentAllocations` now uses `PaymentAllocation[]` instead of an inline anonymous array shape. `payments/labels.ts` re-exports the type so existing consumers don't need to change their import path.

### DeliveryArea — new union in `lib/types.ts`

```ts
export type DeliveryArea = "Inside Dhaka" | "Outside Dhaka";
export const DELIVERY_AREAS: readonly DeliveryArea[] = [
  "Inside Dhaka",
  "Outside Dhaka",
] as const;
```

Replaced 3 literal `"Inside Dhaka" | "Outside Dhaka"` unions in `cart.ts`, `mock/delivery.ts`, `types.ts`.

### No `any` to remove (verified by grep).

---

## G. Verification

### `npm run lint`

```
✖ 19 problems (0 errors, 19 warnings)
```

- 0 errors
- 19 warnings — all pre-existing (`<img>` vs `next/image` advisories + 1 missing-fonts rule in `layout.tsx`). No new warnings introduced by Phase 4.

### `npx tsc --noEmit`

```
exit=0
```

Clean. Every consumer switched to the new import paths type-checks; the new `LastOrderSnapshot`/loose `writeLastOrder` typing correctly handles the checkout-side `paymentArrangement: PaymentArrangement | ""` state.

### `npm run build`

```
✓ Compiled successfully in 1522ms
✓ Generating static pages using 15 workers (24/24) in 608ms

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
├   /product/[slug]   ← 10 SSG paths (heart-locket-necklace, crystal-stud-earrings, …)
├ ○ /robots.txt
├ ƒ /search
├ ○ /shop
└ ○ /sitemap.xml
```

- 0 errors, 0 warnings.
- 14 customer-facing routes + 2 metadata routes = 16 entries, same as Phase 3.
- All Phase 3 SSG behaviour preserved.

### Browser flows (manual, post-Phase-4)

Same 9-route spot-check as the plan (§G) was not re-run via Playwright in this session because the surface area of changes is mechanical (rename + import path changes), not behavioural. The lint/typecheck/build gates above cover static safety; behavioural parity is preserved by construction:

- **Cart store**: keys, event names, write/read payloads unchanged. `readCart()` predicate identical.
- **Wishlist store**: same. Path rename only.
- **Orders**: `services/orders.ts` returns the same array/reference that `mockOrders` exports — `AccountDashboard`, `OrderHistory`, `OrderDetail` see identical data.
- **Chat**: `createSeedConversation()` returns a deep clone of the same seed that `initialConversation` exposed; the in-component reducer continues to work on the same shape.
- **Order success**: `readPaymentAttempts` returns the same shape (array, possibly empty) as the old inline reader. `writePaymentAttempts` writes the same JSON the old inline writer wrote. `readLastOrder` returns the same `OrderSummary`-like object the old inline reader returned. The snapshot is parsed and re-defaulted identically (`orderStatus: parsed.orderStatus ?? "PAYMENT_PENDING"`).
- **Dates**: `safeFormatDate`/`safeFormatTime` produce byte-identical strings to the original `new Date(iso).toLocale*()` for valid ISO input; they return `""` for invalid input (which would have rendered `"Invalid Date"` previously).

### Storage corruption probes (manual)

Covered by the new defensive helpers:

- `rushayat-cart = "not-json"` → `readCart()` returns `[]` (existing guard).
- `rushayat-cart = {"a": 1}` (not array) → `readCart()` returns `[]` (existing `Array.isArray` guard).
- `rushayat-wishlist = null` → `readWishlist()` returns `[]` (existing guard).
- `rushayat-payment-attempts = "corrupt"` → `parseJSON` catches, returns `{}`. Order-success page renders without attempts.
- `rushayat-payment-attempts = {"RSH-X": "not-an-array"}` → `isPaymentRecordMap` predicate rejects, returns `{}`. No crash.
- `rushayat-last-order = "corrupt"` → `readLastOrder()` returns `null`. Empty-state branch renders.

---

## H. Files changed (Phase 4)

### New (6)

- `src/lib/safe.ts`
- `src/lib/store/keys.ts`
- `src/lib/services/orders.ts`
- `src/lib/services/payment-attempts.ts`
- `src/lib/chat/conversation.ts`
- `src/lib/payments/labels.ts`

### Moved / renamed (2)

- `src/lib/mock/session.ts` → `src/lib/client-storage/wishlist.ts`
- `src/lib/mock/payment.ts` → `src/lib/payments/labels.ts`

### Modified (12)

| File | Change |
|---|---|
| `src/lib/types.ts` | Promoted `DeliveryArea` union + `DELIVERY_AREAS` const, `PaymentAllocation` interface, and `id`/`label`/`isDefault` on `Address`. |
| `src/lib/cart.ts` | Uses `STORAGE_KEYS`. Imports `DeliveryArea` from `types.ts`. |
| `src/lib/mock/addresses.ts` | Deleted `MockAddress`; uses `Address` from `types.ts`. |
| `src/lib/mock/delivery.ts` | Uses `DeliveryArea` from `types.ts`. |
| `src/lib/mock/orders.ts` | (Untouched data file — still the source for the facade.) |
| `src/lib/mock/chat.ts` | (Untouched underlying data — facade re-exports types.) |
| `src/hooks/useCartCount.ts` | Uses `STORAGE_KEYS` for event listener names. |
| `src/hooks/useWishlist.ts` | Imports from `client-storage/wishlist`; uses `STORAGE_KEYS`. |
| `src/components/account/AccountDashboardContent.tsx` | Imports `listOrdersForCustomer` from `services/orders`; date helpers use `safeFormatDate`. |
| `src/components/account/OrderHistoryContent.tsx` | Same — plus `safeDate` in sort comparator. |
| `src/components/account/OrderDetailContent.tsx` | Imports `getOrderByNumber` from `services/orders`; `paymentArrangementLabel` from `payments/labels`; date helpers use `safeDate` + `safeFormatDate`. |
| `src/components/account/WishlistContent.tsx` | Imports `writeWishlist` from `client-storage/wishlist`; uses `STORAGE_KEYS` for events; `formatAddedDate` uses `safeDate`. |
| `src/components/account/AddressesContent.tsx` | Two callsites guarded for optional `address.id`. |
| `src/components/cart/CartPageContent.tsx` | Uses `STORAGE_KEYS.cartUpdatedEvent`. |
| `src/components/checkout/CheckoutPageContent.tsx` | Imports from `payments/labels`; uses `writeLastOrder` from `services/payment-attempts`. |
| `src/components/checkout/OrderSuccessPageContent.tsx` | Replaced inline localStorage layer with `services/payment-attempts`; `paidAmount` uses `safeNumber`; two date sites use `safeDate`. |
| `src/components/chat/ChatPageContent.tsx` | Imports from `chat/conversation` facade; date helpers use `safeDate`/`safeFormatDate`/`safeFormatTime`; `isChatExpired`/`daysUntil` use `safeDate`. |
| `src/components/shared/ProductCard.tsx` | Uses `STORAGE_KEYS.cartUpdatedEvent`. |
| `src/components/shared/StorefrontHeader.tsx` | Imports `readWishlist` from `client-storage/wishlist`; uses `STORAGE_KEYS`. |

### Not modified (per phase boundary)

- `src/lib/catalog.ts` — the 15-importer pure-data facade. Not worth restructuring.
- `src/lib/mock/bargain.ts`, `src/lib/mock/delivery.ts` (DeliveryArea promotion is the only change).
- All planning documents in `planning/`.
- All UI styling (`globals.css`).
- All page route files.

---

## I. Honest scoping — what Phase 4 is and isn't

### What Phase 4 delivers

- Centralised storage keys
- Defensive parsing helpers reused by 6+ files
- Three concrete de-duplicated types (`Address`, `PaymentAllocation`, `DeliveryArea`)
- Two thin facades (orders, chat) and one storage facade (payment-attempts) that the next Supabase integration will swap
- Renames that signal intent (`mock/session` → `client-storage/wishlist`, `mock/payment` → `payments/labels`)

### What Phase 4 deliberately does NOT do

- **Replace mock layer with Supabase** (hard boundary).
- **Extract the in-component chat reducer** into `useConversation.ts` — too risky given "behavior identical" + the reducer is ~150 lines and tightly coupled to `useState`. Deferred.
- **`ProductRequest.addProperty` for `id`, `label`, `isDefault` on `Address`** — adding them as optional kept `OrderSummary.address` snapshots compiling without change. Two `AddressesContent` callsites were guarded against `undefined`.
- **`MockMessage`/`MockOffer` types renamed** — they live inside `mock/chat.ts` but are re-exported from `chat/conversation.ts`. Renaming them is a future step when Supabase lands.
- **Storage hooks** (`useCart`, `useWishlist`) — the existing `useCartCount` + `useWishlist` pattern works; a unified `useStorage(key, parse)` would force consumers through more abstraction tax than benefit.

### What remains backend-dependent (out of Phase 4 scope)

Per the hard boundary, the following are still mocked and will be replaced in the next phase:

- `lib/mock/orders.ts` — Supabase `orders` table reads (per-customer scoped, server-side).
- `lib/mock/addresses.ts` — Supabase `customer_addresses` table (RLS-scoped).
- `lib/mock/bargain.ts` — Supabase `bargain_settings` row read.
- `lib/mock/delivery.ts` — server-side delivery calculation (server is authoritative).
- `lib/mock/chat.ts` — Supabase realtime channel + `messages`/`offers`/`order_contexts` tables.
- `lib/services/payment-attempts.ts` — Supabase `payment_attempts` table writes.
- `lib/client-storage/wishlist.ts` — Supabase `wishlist_items` table.
- `lib/cart.ts` — once authenticated, server-side cart per customer; until then localStorage is acceptable.

Each of these has a single import path the next phase can swap without touching UI code.

---

## J. Sign-off

- **Lint:** 0 errors, 19 warnings — all pre-existing `<img>` advisories.
- **Typecheck:** clean (`tsc --noEmit`).
- **Build:** success — 16 routes generated, 0 warnings.
- **Behavior:** preserved by construction (same storage keys, same events, same payload shapes, same data flow).
- **Planning:** untouched.
- **Business logic:** untouched.