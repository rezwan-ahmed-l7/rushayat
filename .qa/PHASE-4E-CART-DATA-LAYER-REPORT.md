# Rushayat — Phase 4E Cart Data Layer

**Status:** CODE-ONLY FOUNDATION COMPLETE  
**Live Supabase:** Not connected

## Implemented

- Server-only cart data access.
- Authenticated customer ownership boundary.
- Active-cart creation/loading.
- Customer-safe cart item reads.
- Server-side product/variation existence and availability validation.
- Variation ownership validation against its product.
- Server-derived current unit price snapshot when an item is added.
- No exact stock quantity is read by the cart layer.
- Removal is scoped to the authenticated customer's active cart.
- Static tests for the cart security/data boundary.

## Important business rules preserved

- REQUESTABLE and UNAVAILABLE items cannot enter a normal purchase cart.
- Products with variations require a valid selected variation.
- Products without variations reject an arbitrary variation ID.
- Client-provided price is never accepted.
- COD remains supported by the existing payment model.
- No stock reservation is introduced at cart time.

## Deliberately deferred

- Guest/anonymous cart flow
- Persistent cart UI migration
- Quantity update endpoint with authoritative stock revalidation
- Cart-to-order conversion
- Atomic stock deduction
- Bargain-adjusted cart pricing
- Live Supabase verification

The final checkout transaction remains responsible for authoritative price/availability revalidation and atomic stock deduction.

## Verification

Static source review and tests are included. Live database/RLS behavior remains blocked until a Rushayat Supabase project exists.
