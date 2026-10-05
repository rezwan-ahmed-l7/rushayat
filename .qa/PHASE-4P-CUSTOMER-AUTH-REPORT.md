# Phase 4P — Customer Authentication / Google Login Foundation

## Scope
- Added a customer-facing Google OAuth entry point.
- Added a dedicated customer login page.
- Added Supabase session logout route.
- Reused the existing Supabase OAuth callback and PKCE exchange.
- Restricted OAuth redirect targets to single-slash relative paths.
- Kept guest checkout available.
- Added static unit coverage for redirect safety.

## Security boundaries
- No custom JWT/session implementation.
- No service-role key.
- Authorization remains database-backed through the existing Supabase auth/admin foundation.
- No customer password collection.
- No open redirects.

## Deferred
- Google provider configuration in the Supabase dashboard.
- Google Cloud OAuth client configuration.
- Email/password authentication.
- Customer profile persistence.
- Wishlist/order/address migration to authenticated data.
- Admin MFA UX.
- Live Supabase Auth verification.

## Verification
- Static auth boundary tests added.
- Live OAuth verification is deferred until a Supabase project and Google provider are configured.
- Existing repository CI/build checks should be run against the branch before merge.
