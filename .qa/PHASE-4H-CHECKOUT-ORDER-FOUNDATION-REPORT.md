# Rushayat — Phase 4H Checkout + Order Foundation

**Status:** CODE-ONLY FOUNDATION COMPLETE  
**Live Supabase:** Not connected

## Implemented

- Checkout domain types for address, payment method, delivery area, quote, and order snapshots.
- Server-side checkout quote validation.
- Product and variation existence/availability revalidation.
- Server-derived current price calculation.
- Client-provided totals/prices/delivery charges are not trusted.
- COD remains a supported payment method.
- Delivery charge is intentionally configuration-backed and cannot be supplied by the customer.

## Business rules preserved

- Inside Dhaka: full bKash or full COD.
- Outside Dhaka: full bKash or delivery charge by bKash + remaining product amount COD.
- REQUESTABLE products cannot enter normal checkout.
- Historical order items will use snapshots rather than future catalog values.
- Bargain/final agreed price must be integrated through an authoritative server-side state transition.
- Stock deduction remains separate and must be atomic at final order/payment confirmation.

## Deliberately deferred

- Persistent order creation.
- Address persistence.
- Guest checkout identity flow.
- Bargain final-price integration.
- Delivery charge configuration.
- Atomic stock deduction.
- Payment attempt creation.
- Live Supabase/RLS verification.
- Checkout UI migration.

The quote layer is intentionally not connected to order creation until the database transaction and stock invariants are implemented.
