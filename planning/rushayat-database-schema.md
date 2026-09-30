# Rushayat — Database Architecture & Schema (Source of Truth)

**Stack:** Next.js (frontend/API) + Supabase (PostgreSQL + Auth + Storage + Realtime)
**Pattern:** Modular Monolith, domain-organized backend (AUTH, CATALOG, CART, CHAT, BARGAIN, ORDERS, PAYMENTS, DELIVERY, CUSTOMERS, ADMIN, ANALYTICS, NOTIFICATIONS)
**Authority:** Derived table-level database artifact for `02-ARCHITECTURE-DATABASE-SPEC.md`. File 02 is the technical source of truth.
**Status:** Reconciled pre-SQL schema; do not generate migrations until this artifact and File 02 remain aligned.

This document translates the technical contract into table-level detail. Where a rule matters for why a column exists, it is noted inline.

---

## 0. Core Identity Principle

`customer_profiles.id` and `admin_users.id` are **the same UUID as the corresponding Supabase Auth user** (`auth.users.id`). There is no separate custom token/session system — Supabase Auth (Anonymous, Email/Password, Google OAuth for customers; Email/Password + TOTP for admins) *is* the identity layer. RLS policies key off `auth.uid()`.

```
auth.users (Supabase-managed)
   │
   ├── customer_profiles.id = auth.users.id   (is_anonymous claim distinguishes guest vs registered)
   └── admin_users.id       = auth.users.id
```

---

## 1. IDENTITY

### `customer_profiles`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | = `auth.users.id` (anonymous or permanent) |
| full_name | text, nullable | collected at first chat/order |
| phone | text, nullable | |
| email | text, nullable | |
| created_at | timestamptz | |
| updated_at | timestamptz | |

- No `account_user_id` link field needed — anonymous → permanent upgrade via Supabase `updateUser()` keeps the same `id`.
- Phone/email are mutable contact info, **not** identity. Never used as a lookup key for "is this the same customer."

### `admin_users`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | = `auth.users.id` |
| full_name | text | |
| email | text, unique | |
| role | enum(`OWNER`,`ADMIN`) | Rushda = OWNER, Night = ADMIN; both full-permission today. Room to add `STAFF` later without redesign. |
| is_active | boolean | default true |
| created_at | timestamptz | |

- No public signup route exists for this table — rows are inserted manually/by an existing admin only.

### `admin_sessions`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| admin_id | uuid, FK → admin_users.id | |
| device_info | text | |
| ip_address | text | |
| user_agent | text | |
| created_at | timestamptz | |
| last_active_at | timestamptz | |
| revoked_at | timestamptz, nullable | |

- **Active Sessions UI is scoped to `WHERE admin_id = current_admin_id` by default** — an admin sees their own security/activity metadata.
- `admin_sessions` is NOT the authoritative Supabase Auth session store. `revoked_at` is metadata for the application's session-management UI and must not be treated as proof that a Supabase Auth session has been revoked.
- ~~`customer_sessions`~~ — dropped. Supabase Anonymous Auth already manages guest sessions; no custom table needed.

---

## 2. CATALOG

### `categories`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| name | text | |
| slug | text, unique | |
| parent_id | uuid, FK → categories.id, nullable | supports subcategories if ever needed |
| sort_order | int | |
| is_active | boolean | |

### `products`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| category_id | uuid, FK → categories.id | |
| name | text | |
| slug | text, unique | |
| description | text | |
| has_variations | boolean | decides whether stock/price live here or on `product_variations` |
| base_price | numeric | ignored if `has_variations = true` |
| sale_price | numeric, nullable | effective price = `sale_price ?? base_price`, via `getEffectivePrice()` |
| stock_quantity | int, nullable | only meaningful if `has_variations = false` |
| low_stock_threshold | int, nullable | admin-only alert trigger, never shown to customer |
| availability_status | enum(`AVAILABLE`,`UNAVAILABLE`,`REQUESTABLE`) | derived/settable; customer never sees raw stock numbers |
| view_count | int | denormalized counter, updated from `product_views` |
| love_count | int | **displayed** count (seeded 40–80 initially); NOT the same as real love events — see `product_loves` |
| purchase_count | int | denormalized counter |
| request_count | int | denormalized counter |
| is_archived | boolean | |
| is_visible | boolean | |
| created_at / updated_at | timestamptz | |

### `product_variations`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| product_id | uuid, FK → products.id | |
| label | text | e.g. "Black / Large" |
| color | text, nullable | |
| size | text, nullable | |
| price | numeric | **authoritative** when `has_variations = true` |
| stock_quantity | int | |
| low_stock_threshold | int, nullable | |
| is_active | boolean | |

### `product_images`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| product_id | uuid, FK → products.id | |
| variation_id | uuid, FK → product_variations.id, nullable | |
| image_url | text | Supabase Storage `products/` or `product-variations/` bucket |
| sort_order | int | |
| is_primary | boolean | |

---

## 3. COMMERCE

### `carts` / `cart_items`
| carts | Type |
|---|---|
| id, PK | uuid |
| customer_id, FK | uuid |
| created_at / updated_at | timestamptz |

| cart_items | Type |
|---|---|
| id, PK | uuid |
| cart_id, FK | uuid |
| product_id, FK | uuid |
| variation_id, FK, nullable | uuid |
| quantity | int |
| added_at | timestamptz |

- **Cart price is never final.** Adding to cart never locks a price or reserves stock. If admin changes price while an item sits in cart, the UI shows an explicit "Price updated from ৳X to ৳Y" — never a silent change.

### `order_contexts`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| conversation_id | uuid, FK → conversations.id | |
| status | enum(`ACTIVE`,`FINALIZED`,`CANCELLED`,`EXPIRED`) | **only one `ACTIVE` per customer at a time** |
| created_at / updated_at / closed_at | timestamptz | |

- This is the "which purchase are we discussing right now" layer, sitting between Conversation and Order. `messages`, `offers`, and `product_requests` all carry `order_context_id`.

### `orders`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_number | text, unique | human-readable, e.g. `RSH-1001` |
| customer_id | uuid, FK | |
| order_context_id | uuid, FK, unique | one order per finalized context |
| status | enum | see State Machines §8 |
| subtotal_amount | numeric | |
| bargain_discount_amount | numeric, default 0 | |
| delivery_charge_amount | numeric | snapshot at order time |
| final_amount | numeric | |
| no_return_acknowledged_at | timestamptz | **not decorative** — proof the customer explicitly checked "I understand this order is non-returnable" |
| created_at / updated_at | timestamptz | |

### `order_items`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_id | uuid, FK | |
| product_id | uuid, FK | for reference only |
| variation_id | uuid, FK, nullable | |
| product_name_snapshot | text | immutable |
| variation_name_snapshot | text, nullable | immutable |
| unit_price | numeric | immutable — "product price is mutable, order price is immutable" |
| quantity | int | |
| discount_amount | numeric | |
| final_item_amount | numeric | |

---

## 4. CONVERSATION

### `conversations`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| customer_id | uuid, FK | persistent V1 conversation owner |
| is_active | boolean | one active conversation per customer |
| customer_access_expires_at | timestamptz | customer-facing access window |
| admin_retention_until | timestamptz, nullable | admin/business retention target |
| created_at / updated_at | timestamptz | |

### `messages`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| conversation_id | uuid, FK | |
| order_context_id | uuid, FK, nullable | ties a message to the specific purchase it belongs to |
| sender_type | enum(`CUSTOMER`,`ADMIN`,`SYSTEM`) | |
| sender_id | uuid, FK → admin_users.id, nullable | null for CUSTOMER/SYSTEM |
| content | text | **rendered as plain text only, never HTML** (XSS prevention) |
| created_at | timestamptz | |

- **Append-only.** No `updated_at`, no edit, no delete — the conversation is the bargain/payment evidence record. Corrections are sent as new messages.

### `offers`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_context_id | uuid, FK | |
| campaign_id | uuid, FK → bargain_settings.id, nullable | |
| offered_amount | numeric | |
| countered_amount | numeric, nullable | |
| status | enum(`PENDING`,`COUNTERED`,`ACCEPTED`,`REJECTED`,`EXPIRED`) | |
| created_at / updated_at | timestamptz | |

- New offers are accepted only while the active bargain window permits them. Historical offers remain immutable evidence.

### `product_requests`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_context_id | uuid, FK | |
| product_id | uuid, FK, nullable | null if it's a totally unlisted item |
| description | text, nullable | for unlisted items |
| quantity | int | |
| status | enum(`REQUESTED`,`ACCEPTED`,`REJECTED`) | |
| created_at / updated_at | timestamptz | |

---

## 5. PAYMENT

### `payments`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | each row is one payment attempt/allocation |
| order_id | uuid, FK | one order can have multiple payment rows |
| payment_method | enum(`BKASH`,`COD`) | |
| payment_purpose | enum(`FULL_ORDER`,`DELIVERY_ADVANCE`,`PRODUCT_COD_REMAINDER`) | payment allocation/obligation |
| payment_status | enum(`NOT_REQUIRED`,`PENDING`,`SUBMITTED`,`VERIFIED`,`REJECTED`) | independent of order/shipment status |
| expected_amount | numeric | amount expected for this allocation |
| paid_amount | numeric | amount submitted/collected for this attempt |
| transaction_id | text, nullable | bKash only |
| sender_bkash_number | text, nullable | bKash only |
| verified_by | uuid, FK → admin_users.id, nullable | |
| verified_at | timestamptz, nullable | |
| rejection_reason | text, nullable | |
| attempt_number | integer | starts at 1 per order + payment purpose |
| supersedes_payment_id | uuid, FK → payments.id, nullable | links a retry to the previous attempt |
| created_at / updated_at | timestamptz | |

- `orders.payment_method` **does not exist** as a field — `payments` is the payment-attempt/obligation source of truth.
- A rejected attempt is never overwritten. Customer resubmission creates a new payment row with a new attempt number and a link to the previous attempt.
- Rejection never auto-cancels the order.

### `payment_proofs`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| payment_id | uuid, FK | |
| image_url | text | private Supabase Storage bucket `payment-proofs/`, not public |
| uploaded_at | timestamptz | |
| expires_at | timestamptz | `uploaded_at + 2 months` — cleanup job deletes the file, but `payments.transaction_id/amount/status/verified_by/verified_at` remain forever |

- Upload validation: real file-content/magic-byte check (not trusted MIME type), size-limited, re-encoded via `sharp` (strips EXIF/polyglot risk), randomized filename.

---

## 6. DELIVERY

### `customer_addresses`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| customer_id | uuid, FK | works identically for guest and registered (same UUID identity) |
| label | text, nullable | Home / Work / Other |
| recipient_name | text | |
| phone | text | |
| division | text | |
| district | text | |
| area | text | |
| full_address | text | |
| landmark | text, nullable | |
| latitude | numeric, nullable | map-assistance only, never identity-verifying |
| longitude | numeric, nullable | |
| is_default | boolean | |
| created_at / updated_at | timestamptz | |

- Explicitly **excluded** fields: NID, postal code, email, country (Bangladesh fixed), ward number, separate upazila field, mandatory address type.
- A checkout-time "Another Address" entry auto-saves here (non-default), with a simple dedupe check on exact-match fields.

### `delivery_addresses` (order snapshot)
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_id | uuid, FK, unique | |
| recipient_name / phone / division / district / area / full_address / landmark / latitude / longitude | — | copied verbatim at checkout |
| created_at | timestamptz | |

- Immutable. A later change to `customer_addresses` never touches this.
- Address is editable up to payment; after payment, changes go through chat → admin, manually.

### `shipments`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| order_id | uuid, FK, unique | |
| courier | text | default `'CarryBee'` — modeled behind a `DeliveryProvider` interface (`ManualCarryBee` now, `CarryBeeAPI` adapter later) |
| consignment_id | text, nullable | entered manually by admin today |
| delivery_charge | numeric | snapshotted, independent of later CarryBee rate changes |
| shipment_status | enum(`NOT_SHIPPED`,`SHIPPED`,`OUT_FOR_DELIVERY`,`DELIVERED`,`FAILED`,`RETURNED`) | tracked separately from `orders.status` |
| shipped_at / delivered_at | timestamptz, nullable | |
| created_at / updated_at | timestamptz | |

---

## 7. ENGAGEMENT

### `product_loves`
| id, PK | product_id, FK | customer_id, FK | created_at |
|---|---|---|---|
| uuid | uuid | uuid | timestamptz |
- Unique on `(product_id, customer_id)`. Public social-proof signal — feeds `products.love_count` alongside the seeded base, but real events are tracked separately from the displayed number (never presented as a false verified-customer claim).

### `wishlist_items`
| id, PK | product_id, FK | customer_id, FK | created_at |
|---|---|---|---|
| uuid | uuid | uuid | timestamptz |
- Unique on `(product_id, customer_id)`. **Private** — distinct purpose from Love (personal save-for-later vs public reaction). Works for guests via the same Supabase identity.

### `product_feedback`
| id, PK | order_id, FK | customer_id, FK | feedback_text | created_at |
|---|---|---|---|---|
- Admin-only visibility. Not public reviews (dropped entirely for V1).

### `product_views`
| id, PK | product_id, FK | customer_id, FK, nullable | viewed_at |
|---|---|---|---|
- Powers "Recently Viewed" (individual) and popularity ranking (aggregated). One customer's view history is never used to personalize another customer's homepage.

### `search_events`
| id, PK | customer_id, FK, nullable | search_query | created_at |
|---|---|---|---|
- Lightweight; old detailed rows get aggregated/deleted per retention policy rather than kept as personal data forever. Powers PostgreSQL full-text search relevance tuning and future demand insight — **not** an ML feature store.

---

## 8. SYSTEM

### `notifications`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| recipient_type | enum(`ADMIN`,`CUSTOMER`) | |
| recipient_id | uuid | |
| type | text | e.g. `NEW_ORDER`, `PAYMENT_SUBMITTED`, `LOW_STOCK`, `ORDER_SHIPPED` |
| payload | jsonb | |
| is_read | boolean | |
| created_at | timestamptz | |

- In-app + chat system messages only for V1. No SMS/paid push.

### `audit_logs`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| admin_id | uuid, FK | |
| action | text | e.g. `PAYMENT_VERIFIED`, `PRICE_CHANGED`, `STOCK_CHANGED` |
| entity_type | text | e.g. `product`, `order`, `payment` |
| entity_id | uuid | |
| old_value | jsonb, nullable | |
| new_value | jsonb, nullable | |
| created_at | timestamptz | |

- Every sensitive admin action logs here. Retained long-term.

### `bargain_settings`
| Column | Type | Notes |
|---|---|---|
| id | uuid, PK | |
| is_enabled | boolean | **default false** |
| minimum_cart_value | numeric | |
| maximum_discount_amount | numeric | **backend-only**, never shown to customer |
| starts_at / ends_at | timestamptz | |
| created_by | uuid, FK → admin_users.id | |
| created_at / updated_at | timestamptz | |

- Bargain never discounts `delivery_charge_amount` — subtotal only.

---

## 9. Storage Buckets

| Bucket | Access |
|---|---|
| `products/` | public read |
| `product-variations/` | public read |
| `payment-proofs/` | **private**, authorized access only (owner customer via signed URL, or admin) |

---

## 10. State Machines

**Order Context:**
`ACTIVE → FINALIZED` (on final confirmation) `/ CANCELLED (manual) / EXPIRED (only by an explicit business/operations expiry policy when enabled)`

**Order:**
`PAYMENT_PENDING → PROCESSING → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED`
(`CANCELLED` reachable only before the payment boundary)

**Payment** (per row, independent of Order status):
`NOT_REQUIRED` / `PENDING → SUBMITTED → VERIFIED`
`SUBMITTED → REJECTED`; resubmission creates a new payment row → `SUBMITTED`

**Shipment** (independent of Order status):
`NOT_SHIPPED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED`
(`FAILED → RETURNED` — exact retry/refusal policy remains a launch-open business decision)

**Offer:**
`PENDING → COUNTERED (loop) → ACCEPTED / REJECTED / EXPIRED`

**Product availability** (derived, not stored as independent state beyond the enum):
`AVAILABLE ↔ UNAVAILABLE / REQUESTABLE` — zero stock triggers the no-stock condition, but the business/admin rule determines whether the customer-facing state is UNAVAILABLE or REQUESTABLE. Exact stock is never shown to customers; no reservation exists at any pre-payment stage.

---

## 11. RLS Approach (applies uniformly, guest and registered alike)

```
Customer-owned tables:
   RLS must verify ownership through the relevant relationship. Direct `customer_id = auth.uid()` is valid only where the table actually contains the customer_id. Child tables such as messages, order_items, offers, product_requests, payment_proofs, shipments, and delivery_addresses require relationship-based policies or approved security-definer helpers.

Admin tables: `is_admin(auth.uid()) = true` (helper checks an active admin_users record).

Public catalog (products, categories, product_images):
   RLS: read = true for everyone; write = admin only

payment-proofs storage bucket:
   RLS: owner (via signed URL) or admin only
```

- `is_anonymous` JWT claim differentiates guest vs registered where behavior actually needs to differ (e.g. certain UI prompts) — RLS itself doesn't need a separate guest path.
- All queries go through Supabase's parameterized client — no raw string-concatenated SQL, ever.

---

## 12. What's Deliberately NOT in V1

- Public reviews/star ratings, coupon/promo codes, stock reservation, ML/AI recommendation, conversational chatbot, return/refund system (schema left extensible, not built), paid SMS/OTP, paid bKash/CarryBee API.

---

## 13. Still Genuinely Open (not schema-blocking)

- Failed/returned COD parcel policy (affects a possible future `customer_flags` note, not core schema)
- Product photography timeline (non-technical)
- Legal review: Privacy Policy/ToS content, Bangladesh Digital Commerce Guideline check against the no-return policy

---

*Next step after this: verify File 02 and this artifact are still aligned, resolve any remaining open business decisions, then turn each table into an actual Supabase migration (SQL). Build domain by domain per the locked backend structure (AUTH → CATALOG → CART/CHAT → ORDERS → PAYMENTS → DELIVERY → ADMIN → ANALYTICS).*
