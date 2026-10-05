# Rushayat — Phase 4D Catalog Data Layer

**Status:** CODE-ONLY FOUNDATION COMPLETE  
**Live Supabase:** Not connected

## Implemented

- Customer-safe catalog TypeScript contracts.
- Server-only catalog data-access module.
- Explicit column lists; no `select("*")`.
- Product reads use the safe `catalog_products` view.
- Variation reads use the safe `catalog_product_variations` view.
- Image reads use the safe `catalog_product_images` view.
- Category reads are limited to active categories.
- Product lookup is slug-based and returns null when not found.
- Product details load category, variations, and images without exposing inventory quantities.

## Security boundary

The customer catalog contract contains no `stock_quantity`, internal low-stock threshold, purchase count, request count, archive state, or other operational inventory values.

The existing product table remains authoritative; the storefront reads the dedicated security-invoker views. Supabase's `security_invoker=true` view configuration is used so the underlying table RLS policies apply to view queries.

## Deliberately deferred

- Admin catalog CRUD
- Product image upload
- Storage-backed public product image URLs
- Search/filter query implementation
- Pagination strategy
- Cache/revalidation policy
- Live Supabase verification
- Catalog UI migration from mock data

## Verification

Static source review is complete. Live database queries and RLS tests are blocked until a real Supabase project exists.
