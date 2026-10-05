# Rushayat — Pre-P0 Cleanup Phase 1 Report

**Date:** 2026-10-05  
**Branch:** `phase-1/pre-p0-cleanup`

## Verdict

**PASS — ready for Phase 2 (Social Settings), with one documented follow-up.**

This phase intentionally did not implement Social Settings, live Supabase backend, authentication, stock/order transactions, or P0-6.

## Completed

### 1. Migration syntax blocker fixed

Fixed `supabase/migrations/0001_core_schema.sql`:

- `public.is_owner()` now uses valid PostgreSQL dollar quoting:
  `as $$ ... $$;`
- The function body and permissions were otherwise left unchanged.

This was the only SQL source defect confirmed during the pre-P0 syntax review.

### 2. Main-branch cleanup state reviewed

The current `main` branch already contains the valid cleanup work from the previous frontend phases:

- REQUESTABLE product flow correction
- newsletter UI removal work
- unsupported marketing-claim cleanup
- footer social-link deferral via `src/lib/social/links.ts`
- bKash/manual-verification homepage wording
- frontend architecture/test cleanup

No valid cleanup work was removed or reverted.

### 3. COD decision preserved

**COD remains part of Rushayat V1.**

The current code and schema support:

- FULL_BKASH
- FULL_COD
- PARTIAL_BKASH_COD
- payment records for BKASH and COD

No COD removal was performed.

### 4. Social identity was not invented

No Facebook, Instagram, or WhatsApp destination was invented or restored from an unverified value.

The existing footer configuration remains deferred until the Social Settings phase.

## Migration review

Reviewed migrations:

- `0001_core_schema.sql`
- `0002_commerce_orders_payments.sql`
- `0003_security_realtime.sql`
- `0004_schema_alignment.sql`

The migration set is structurally advanced and aligned with the current architecture, but it is **not yet proof of a live/verified Supabase environment**.

Important backend work remains for later phases:

- live migration execution
- RLS verification against real roles
- server-side authorization
- atomic stock deduction
- transaction-safe order creation
- payment-proof validation
- realtime verification
- admin authorization/security hardening

## Known follow-up for Phase 2

`src/components/home/HomePageContent.tsx` still contains the historical `@rushayat_official` Instagram display/link.

This was **not modified in Phase 1** because the destination has not been verified and the correct solution is the upcoming admin-driven Social Settings system, not another hardcoded guess.

Phase 2 must centralize this value with the same settings source used by the footer.

## Explicitly not done

- Social Settings
- Admin panel
- Customer Auth
- live catalog/cart/order backend
- P0-6 atomic stock transaction
- real chat/realtime implementation
- payment verification backend
- CarryBee backend
- analytics/notifications backend
- security hardening beyond the migration syntax correction

## Phase 2 readiness

The repository is ready to proceed to:

**Phase 2 — Social Settings**

The agent may now implement the previously prepared Phase 2 Social Settings prompt. It must also remove the remaining hardcoded homepage social destination by routing the display/link through the new settings source.
