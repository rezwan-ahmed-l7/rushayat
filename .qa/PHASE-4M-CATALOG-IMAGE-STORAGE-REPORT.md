# Phase 4M — Catalog Image Storage Foundation Report

## Implemented
- Dedicated public product-images bucket for storefront assets.
- JPG, PNG and WebP allowlist.
- 5 MB per-image limit.
- Admin-only storage mutation policies.
- Deterministic product-scoped object paths.
- Admin-only database RPC for product image rows.
- Variation-to-product relationship validation.
- Server-side public URL resolution.
- Failed database insert cleans up the newly uploaded object.
- Delete removes the DB row and attempts storage cleanup.
- Payment-proof storage remains private and separate.

## Not included
- Admin image-management UI.
- Image editor/cropping.
- Bulk import.
- Live Supabase verification.
- Automated orphan-object cleanup.

## Security
- No service-role key.
- No customer storage mutation.
- Payment proofs remain private.
