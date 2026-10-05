# Phase 4I — Payment Foundation Report

## Scope

Code-first manual payment foundation for Rushayat:
- manual bKash submission
- private payment-proof storage integration
- customer-owned payment reads
- admin verification/rejection
- rejected-payment retry attempts
- COD preserved
- no paid gateway/API
- no PIN/OTP collection

## Implemented

### Database
- Added `0007_payment_submission_foundation.sql`.
- Customer payment reads are ownership-scoped through the order relationship.
- Customer payment-proof reads are ownership-scoped through payment → order.
- Customer bKash submission runs through a server-authoritative database function.
- Expected amount and payment method are read from the existing payment row.
- A rejected bKash attempt creates a new payment attempt linked through `supersedes_payment_id`.
- Admin verification requires an authenticated active admin.
- Admin rejection requires a reason.
- Payment proof metadata is validated for JPG/PNG/WebP and max 5 MB.
- Payment history is not deleted or rewritten into a new financial record.

### Server layer
- Added payment types and server data access.
- bKash submission uploads through the existing private `payment-proofs` helper, then records the proof through the database function.
- No service-role key or paid payment gateway is used.
- Admin verify/reject calls are separated from customer submission.
- Customer payment listing is ownership-controlled by RLS.

### Checkout integration invariant
- COD remains supported.
- Inside-Dhaka full bKash and full COD remain supported.
- Outside-Dhaka full bKash and delivery-advance bKash + product remainder COD remain supported.
- Order finalization requires bKash verification when a bKash obligation exists.
- Rejected bKash attempts do not permanently block a valid later retry.

## Pre-live corrections included

Phase 4H's migration was corrected in this branch before live application:
- fixed the private RPC grant signature
- fixed public `finalize_order` SQL dollar quoting
- preserved product/variation name snapshots correctly
- added delivery-address snapshot creation
- aligned bKash finalization with retry semantics

## Not done

- Live Supabase application/verification
- Admin payment UI
- Customer checkout/payment UI migration
- actual bKash merchant number configuration
- payment notifications
- automated proof cleanup/retention job
- virus/content scanning
- signed-URL authorization tests against a live project

## Verification status

Static tests should pass once dependencies are installed. Live database verification remains intentionally deferred because no connected Supabase project is available.

## Safety boundary

This phase does not introduce COD removal, paid payment gateways, payment PIN/OTP collection, AI payment decisions, or customer control over authoritative financial amounts.
