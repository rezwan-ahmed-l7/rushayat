# Rushayat — Phase 4A Database Architecture & Security Audit

**Phase:** 4A — Database Architecture / RLS / Storage Preflight  
**Status:** CODE-ONLY AUDIT COMPLETE — LIVE SUPABASE VERIFICATION PENDING  
**Branch:** `phase-4/database-foundation-audit`  
**Base:** `main`

## Purpose

Audit the existing Supabase migrations against the three Master Specifications before creating or connecting the real Supabase project.

This phase intentionally does **not** apply SQL to a live project.

## Verified foundation

- Migrations `0001` through `0005` are present and ordered.
- Core identity, catalog, commerce, conversations, payments, delivery, analytics, notifications, audit logs, and social settings are represented.
- RLS is enabled on the application tables defined by the current migrations.
- Payment proofs use a private Storage bucket.
- Social settings remain compatible with the Phase 2 implementation.
- COD remains part of the payment model.
- No paid gateway or courier API is introduced.

## Findings requiring correction before live production

### P0 — Exact stock is exposed by public table reads

The current public SELECT policies on `products` and `product_variations` expose the underlying rows. Those rows contain `stock_quantity`.

This conflicts with the business specification: customers must never see exact stock quantities.

**Required implementation direction:**
- Keep inventory columns private to trusted server/admin operations.
- Expose only customer-safe catalog fields through a dedicated public read model/view or server-side data-access boundary.
- Customer-facing reads must expose availability state, not exact stock.
- Re-check stock server-side at purchase time.

Do not solve this by trusting the frontend to hide the column.

### P0 — Payment creation must not trust client financial values

The current customer INSERT policy for `payments` restricts ownership/status but does not make the server authoritative for values such as `expected_amount`, `paid_amount`, payment purpose, or method.

The architecture specification explicitly requires financial values to be server-authoritative.

**Required implementation direction:**
- Customer input may request a payment arrangement/submission.
- Server/domain code calculates authoritative expected amounts from the order snapshot and payment arrangement.
- Client-provided totals must never become authoritative through a direct table insert.
- Payment verification remains admin-controlled.

### P0 — Order creation and stock decrement need an atomic backend transaction

The current schema contains stock columns and order tables, but the database layer does not yet expose the final purchase transaction required by the P0 stock invariant.

Required invariant:

1. Re-read product/variation and current availability.
2. Atomically decrement stock only when sufficient stock exists.
3. Check affected rows.
4. Create order/order items using authoritative server values.
5. Keep stock decrement and order creation transactionally consistent.
6. REQUESTABLE items cannot enter normal purchase.
7. Concurrent buyers must not oversell.

The prohibited pattern is:

`SELECT stock -> application check -> UPDATE stock`

### P1 — Guest identity must be completed before customer data flow

The business specification supports anonymous Supabase Auth identities.

The current database policies are written primarily around authenticated callers. The live implementation must explicitly establish how anonymous Auth users are mapped to `customer_profiles`, carts, conversations, and order contexts without accidentally allowing unauthenticated `anon` access to private customer data.

### P1 — Public catalog read model should be explicit

The current table-level public policies make the security boundary depend on column-level application discipline.

A safer architecture is:
- private base tables for authoritative catalog/inventory data;
- customer-safe read model for storefront fields;
- admin/server access to authoritative fields.

This also prevents future additions such as internal cost, stock, supplier, or operational fields from accidentally becoming public.

### P1 — Payment-proof upload constraints need application-level validation

The private bucket is correct, but live implementation must additionally enforce:
- allowed MIME types;
- file-size limit;
- safe generated storage paths;
- ownership/order/payment relationship;
- no public bucket exposure;
- no customer access to another customer's proof.

The browser must never receive a service-role/secret key.

### P1 — Append-only business records need mutation restrictions

Messages are intended to be append-only business evidence. The current admin `FOR ALL` policy is broader than the business rule and can permit ordinary UPDATE/DELETE operations if application code reaches those tables directly.

The final live policy should permit only the intended operations:
- customer/admin message INSERT;
- authorized message SELECT;
- no ordinary UPDATE/DELETE.

The same review should be applied to historical payment/order records.

## Deliberately not changed in this phase

- Customer Auth implementation
- Admin login/2FA
- Catalog data migration
- Cart persistence
- Bargain engine
- Order creation
- Payment verification
- Payment proof upload implementation
- Realtime chat
- CarryBee integration
- Notifications
- Analytics
- Deployment
- Real Supabase project/database

## Next code-first work

Before connecting Supabase, implement the domain/data-access boundaries needed for:

1. safe public catalog reads;
2. server-authoritative pricing;
3. atomic stock/order transaction contract;
4. payment submission contract;
5. private payment-proof storage contract;
6. append-only message mutation contract;
7. guest/customer identity mapping.

After those contracts are implemented and statically tested, the real Supabase project can be connected and the migrations applied once, followed by live RLS/security verification.

## Verification status

- Repository/migration audit: PASS
- Business-spec alignment review: PASS with P0/P1 findings above
- Live database verification: BLOCKED — no Supabase project is connected
- Live RLS advisor scan: BLOCKED — no Supabase project is connected
- Live migration execution: BLOCKED — no Supabase project is connected

**Conclusion:** The project should not connect the real Supabase database yet. The identified security/data-flow boundaries should be completed first.
