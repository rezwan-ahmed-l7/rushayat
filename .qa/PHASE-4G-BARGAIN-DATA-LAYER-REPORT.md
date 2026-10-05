# Rushayat — Phase 4G Bargain Data Layer

**Status:** CODE-ONLY FOUNDATION COMPLETE
**Live Supabase:** Not connected

## Implemented

- Customer-scoped bargain context lookup.
- Server-side bargain enable/window checks.
- Server-side validation that the purchase context is active.
- Customer offer amount validation.
- Prevention of a second simultaneous pending/countered offer in the same context.
- Explicit offer column selection.
- No client-controlled discount cap, campaign, or final price.

## Business rules preserved

- Bargain is optional and controlled by Rushayat.
- Bargain remains a conversation/order-context workflow.
- Accept/reject/counter/final agreed price remains server-authoritative and is deferred to the next bargain state-machine slice.
- No coupons are introduced.
- No AI determines bargain prices.
- No stock reservation is introduced.
- COD remains supported.

## Deliberately deferred

- Admin counter/accept/reject actions
- Final agreed-price state transition
- Bargain eligibility based on authoritative cart subtotal
- Offer expiry enforcement at the database transaction boundary
- Atomic order conversion
- Live Supabase/RLS verification
- Bargain UI migration
