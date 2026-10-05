# Phase 4Q — Authenticated Customer Data Foundation

## Status

Implementation complete as a code-first foundation. Live Supabase verification remains deferred until the Rushayat Supabase project is created and migrations are applied.

## Implemented

- Authenticated customer profile creation/refresh using the existing Supabase Auth user id.
- Customer profile updates remain ownership-scoped by RLS.
- Authenticated wishlist persistence through `wishlist_items`.
- Guest/local wishlist synchronization after authentication.
- Authenticated wishlist toggle actions use server-side ownership checks.
- Guest/local cart synchronization after authentication.
- Guest cart merge adds quantities to an existing authenticated cart line instead of overwriting it.
- Authenticated quick-add now uses the server cart action; unauthenticated users retain local-cart fallback.
- Account identity card now reads the authenticated customer's profile instead of the previous sample identity.
- Account sign-out uses the existing server logout route.
- Global customer-data synchronization runs after an authenticated session is available.
- Static foundation tests added for profile ownership, wishlist persistence, cart merge, synchronization, and account identity wiring.

## Security boundaries

- Customer profile reads/writes are tied to `auth.uid()` through the existing RLS policies.
- Wishlist operations are scoped to the current authenticated user.
- Cart merge uses the existing server-side cart validation and authenticated ownership boundary.
- Client-supplied prices are not accepted as authoritative values.
- No service-role key or custom session/token system was introduced.
- Guest data is retained locally if synchronization fails.

## Deferred

- Live Supabase project configuration and migration execution.
- Google Cloud OAuth client/provider configuration.
- Full account profile editing UI.
- Customer address persistence/migration.
- Order history migration.
- Realtime cart synchronization.
- Anonymous Supabase Auth identity and guest-to-anonymous conversion.
- Production verification against live RLS/Data API/Storage.
