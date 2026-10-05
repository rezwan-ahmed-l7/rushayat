# Rushayat — Phase 4F Conversation + Realtime Foundation

**Status:** CODE-ONLY FOUNDATION COMPLETE
**Live Supabase:** Not connected

## Implemented
- Customer-scoped conversation reads.
- Customer message creation with server-side validation.
- Conversation status and expiry checks.
- Append-only customer message path.
- Narrow Realtime INSERT subscription for one conversation.
- No public chat history or cross-customer conversation lookup.

## Business rules preserved
- Website chat remains the primary purchase conversation channel.
- One active purchase context per customer remains a later database invariant.
- Chat is evidence/context, not public reviews.
- No message edit/delete is exposed.
- Intended customer access window remains about 30 days.
- Bargain/payment proof will use the conversation/order context rather than a second unrelated purchase chat.

## Realtime note
Supabase currently recommends Broadcast for scalable Realtime architectures, while Postgres Changes is the simpler option. This foundation uses Postgres Changes because persisted message rows are the authoritative history. Live publication/RLS verification remains deferred until the project exists.

## Deliberately deferred
- Live publication/RLS verification
- Admin conversation data layer
- One-active-purchase-context database constraint
- Typing/presence
- Notifications
- Bargain state
- Chat UI migration
