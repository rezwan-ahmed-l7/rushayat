# Rushayat — Phase 4B Auth Foundation

Status: CODE-ONLY FOUNDATION COMPLETE
Live Supabase: Not connected

## Implemented

- Central server-side authenticated-user lookup through Supabase Auth.
- Central admin and owner guards backed by database functions is_admin() and is_owner().
- OAuth callback at /auth/callback.
- Safe next-path handling to prevent open redirects.
- No custom session-token system.
- No authorization decisions based on user-editable metadata.
- Static tests for the auth boundary.

## Intentionally deferred

- Google OAuth provider configuration
- Customer anonymous-auth flow
- Customer profile creation/update flow
- Admin login UI
- Admin MFA enrollment/challenge UX
- Session revocation/device management
- Live Auth configuration and redirect URLs
- Supabase project verification

These require the real Supabase Auth environment or belong to later customer/admin slices.

## Security decisions

- Supabase Auth owns authentication/session lifecycle.
- Database is_admin() and is_owner() own authorization.
- Client metadata is never trusted for role checks.
- Sensitive server actions should call an auth guard before mutating data.
- No service-role/secret key is introduced.
- No custom JWT/session implementation is introduced.

## Verification

Static auth tests are included. Live Auth verification remains blocked until a Rushayat Supabase project is connected.
