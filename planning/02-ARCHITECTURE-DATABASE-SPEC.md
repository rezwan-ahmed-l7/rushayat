# Rushayat — Architecture & Database Specification

**Document:** `02-ARCHITECTURE-DATABASE-SPEC.md`  
**Version:** 1.1  
**Status:** Master Specification — Architecture, Database, API, Authentication & Security  
**Project:** Rushayat  
**Language:** English  
**Authority:** This document is authoritative for the technical architecture and data model.  
**Depends On:** `01-BUSINESS-UX-SPEC.md`
**Database Artifact:** `rushayat-database-schema.md` is a derived implementation artifact of this document; it must never contradict this specification.

---

## 1. Document Purpose

This document defines the technical architecture required to implement Rushayat as a real, secure, maintainable, low-cost social-commerce storefront and administration system.

It covers:

- system architecture
- technology stack
- frontend/backend boundaries
- application domains
- data flow
- PostgreSQL database design
- relationships and constraints
- indexing strategy
- authentication and authorization
- Supabase integration
- Row Level Security (RLS)
- API contracts
- business-rule enforcement
- file storage
- payment architecture
- delivery architecture
- chat architecture
- notifications
- analytics
- security and threat model
- failure handling
- scalability boundaries
- backup and recovery architecture
- environment configuration
- architecture decisions

This document is implementation-oriented. It must be treated as a technical contract by developers and AI coding agents.

---

# 2. Architectural Principles

The system MUST follow these principles:

1. **Security before convenience.**
2. **Business-critical values are calculated and validated on the server.**
3. **The frontend is untrusted.**
4. **PostgreSQL is the source of truth for persistent business data.**
5. **Supabase Auth is the source of truth for authentication identity and sessions.**
6. **RLS is part of the security model, not an optional extra.**
7. **Admin authorization must be enforced server-side.**
8. **Historical order/payment data must not be silently mutated.**
9. **Messages are append-only evidence.**
10. **Payment records are separate from order status.**
11. **One order may contain multiple payment attempts/records.**
12. **No custom customer session-token system is required when Supabase Auth can provide the identity/session boundary.**
13. **No paid payment gateway is required for V1.**
14. **No CarryBee API is required for V1.**
15. **No full AI chatbot is part of the architecture.**
16. **No ML recommendation engine is part of V1.**
17. **Prefer a modular monolith over microservices.**
18. **Use database transactions for operations that must remain atomic.**
19. **Design interfaces so future external APIs can be added without rewriting the domain model.**
20. **Keep the initial system simple enough for a small business while leaving clear extension points.**

---

# 3. System Overview

## 3.1 High-Level Architecture

```text
                         CUSTOMER
                            |
                            v
                 Next.js Web Application
                            |
          +-----------------+------------------+
          |                 |                  |
          v                 v                  v
     Server/UI         Route Handlers     Server Actions
                            |
                            v
                 Application / Domain Layer
                            |
          +-----------------+------------------+
          |                 |                  |
          v                 v                  v
     Supabase Auth      PostgreSQL         Supabase Storage
          |                 |                  |
          |                 |                  |
          +--------+--------+------------------+
                   |
                   v
             Supabase Realtime
                   |
                   v
              Customer/Admin Chat


External/manual business operations:

Customer
   |
   +--> Manual bKash payment
   |       |
   |       v
   |   Payment submission
   |       |
   |       v
   |   Admin verification
   |
   +--> COD
           |
           v
        CarryBee
           |
           v
   Manual shipment/tracking update


Developer:

VS Code
  |
 Git
  |
 GitHub
  |
  +--> CI checks
  |
  +--> Hosting deployment
```

---

# 4. Architectural Style

Rushayat will use a **modular monolith**.

The application is one deployable Next.js application, but business responsibilities are separated into domain modules.

It MUST NOT begin as:

- microservices
- Kubernetes
- separate backend server
- separate chat server
- separate payment service
- separate recommendation service
- unnecessary message queues

The architecture must allow these to be introduced later only if scale actually requires them.

---

# 5. Technology Stack

## 5.1 Application

| Layer | Technology |
|---|---|
| Language | TypeScript |
| Framework | Next.js |
| UI | React |
| Styling | Tailwind CSS |
| Component system | shadcn/ui or equivalent suitable free component primitives |
| Backend | Next.js Route Handlers / Server Actions / server-side modules |
| Database | PostgreSQL |
| Managed backend | Supabase |
| Authentication | Supabase Auth |
| Storage | Supabase Storage |
| Realtime | Supabase Realtime |
| Version control | Git + GitHub |
| Testing | Vitest + integration/e2e tooling appropriate to the final stack |
| Hosting | Select a legitimate suitable free/low-cost provider after current terms are verified |

Technology choices may change only when there is a documented technical reason.

---

# 6. Supabase Responsibilities

Supabase provides several separate capabilities.

## 6.1 PostgreSQL

Use PostgreSQL for:

- products
- categories
- variations
- carts
- order contexts
- orders
- order items
- conversations
- messages
- offers
- product requests
- payments
- payment proofs metadata
- delivery snapshots
- shipments
- customer addresses
- love events
- wishlist
- analytics events
- notifications
- admin records
- audit logs
- bargain settings

## 6.2 Supabase Auth

Use Supabase Auth for:

- customer identity
- anonymous guest identity
- Google OAuth
- email/password fallback
- authentication sessions
- account conversion from guest to registered customer
- password reset flows where applicable

Do not create a second custom authentication system for customers.

## 6.3 Supabase Storage

Use private/public storage buckets according to the sensitivity of the file.

Recommended logical buckets:

```text
product-images
payment-proofs
```

Product images may be publicly readable if the final security design allows it.

Payment proofs MUST remain private.

## 6.4 Supabase Realtime

Use Realtime for:

- customer/admin chat messages
- unread counts where appropriate
- conversation status changes
- payment/order notification events where useful

Realtime is an enhancement to database state, not the source of truth.

If realtime delivery fails, the UI must be able to refresh/poll and retrieve the authoritative PostgreSQL state.

---

# 7. Application Domain Modules

The codebase should be organized around business domains.

```text
AUTH
CATALOG
CART
CUSTOMERS
CHAT
ORDER_CONTEXT
BARGAIN
ORDERS
PAYMENTS
DELIVERY
ENGAGEMENT
NOTIFICATIONS
ANALYTICS
ADMIN
SECURITY
```

A domain should own:

- validation
- business rules
- database operations
- service functions
- relevant types
- relevant tests

Avoid one giant `utils` or `services` folder containing unrelated business logic.

---

# 8. Request Processing Pipeline

Every sensitive application operation should conceptually follow:

```text
HTTP Request
    ↓
Authentication
    ↓
Authorization
    ↓
Input Validation
    ↓
Business Rule Validation
    ↓
Database Transaction (when required)
    ↓
Audit / Event Recording (when required)
    ↓
Response
```

Example:

```text
Customer submits payment
        ↓
Authenticated customer identified
        ↓
Verify customer owns the order/payment
        ↓
Validate payment input
        ↓
Validate allowed payment state transition
        ↓
Store payment submission
        ↓
Store payment proof metadata
        ↓
Create admin notification
        ↓
Return safe response
```

The frontend MUST NOT be responsible for deciding whether an operation is allowed.

---

# 9. Frontend / Backend Responsibility Boundary

## 9.1 Frontend Responsibilities

The frontend may handle:

- rendering
- local UI state
- form interaction
- optimistic visual updates where safe
- client-side validation for usability
- displaying server responses
- navigation
- loading states
- error states

## 9.2 Backend Responsibilities

The backend MUST handle:

- authorization
- price validation
- stock validation
- delivery-charge validation
- bargain validation
- order creation
- payment state transitions
- order state transitions
- stock deduction
- ownership checks
- admin role checks
- file-upload authorization
- notification creation
- audit logging
- security-sensitive database operations

Client-side validation is never a substitute for server-side validation.

---

# 10. Database Design Principles

## 10.1 Primary Keys

Use UUID-style identifiers for internal entities unless there is a specific reason to use another type.

Business-facing order numbers should be separate from internal order IDs.

Example:

```text
orders.id           = internal UUID
orders.order_number = human-readable order identifier
```

## 10.2 Foreign Keys

All relationships that represent mandatory database relationships should use foreign keys.

Do not rely only on application code to maintain referential integrity.

## 10.3 Historical Snapshots

Orders must preserve historical values.

For example, an order item should store:

- product name snapshot
- variation name snapshot
- unit price
- quantity
- line total

A later product edit must not rewrite historical order information.

The delivery address used for an order must also be stored as an immutable order-specific snapshot.

---

# 11. Core Database Schema

The following is the authoritative logical schema.

Implementation may add technical fields such as `created_at`, `updated_at`, or internal metadata where necessary.

---

## 11.1 `admin_users`

Purpose: application-level admin identity and role metadata.

Suggested fields:

```text
id                  UUID PK
auth_user_id        UUID UNIQUE NOT NULL
full_name           TEXT NOT NULL
email               TEXT NOT NULL
role                TEXT NOT NULL
is_active           BOOLEAN NOT NULL DEFAULT true
totp_enabled        BOOLEAN NOT NULL DEFAULT false
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Rules:

- no public admin signup
- `auth_user_id` references Supabase Auth identity
- only authorized existing admins may be provisioned
- inactive admins cannot perform admin operations

Possible roles:

```text
OWNER
ADMIN
STAFF (future)
```

V1 business requirement:

- Rushda: Owner/Admin
- Night: Admin

---

# 12. `admin_sessions`

Purpose: application-level administrative session tracking when required by the final admin authentication implementation.

Suggested fields:

```text
id                    UUID PK
admin_id              UUID FK -> admin_users.id
session_token_hash    TEXT NOT NULL
device_label          TEXT
browser               TEXT
ip_address            INET
created_at            TIMESTAMPTZ NOT NULL
last_active_at        TIMESTAMPTZ NOT NULL
expires_at            TIMESTAMPTZ NOT NULL
revoked_at            TIMESTAMPTZ
```

Security rules:

- never store raw session tokens
- store only hashes if application-managed session records are required
- allow revoke-current-session
- allow revoke-other-sessions
- display active sessions to admins
- do not duplicate Supabase customer session management

If Supabase/Auth session handling can provide the required admin-session functionality safely, this table may be reduced or used only for audit/security metadata.

---

# 13. `customer_profiles`

Purpose: business profile associated with a Supabase Auth user.

Suggested fields:

```text
id                  UUID PK
auth_user_id        UUID UNIQUE NOT NULL
full_name           TEXT NOT NULL
email               TEXT
phone               TEXT
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Rules:

- `auth_user_id` is the identity boundary
- internal UUID is used as the relational key
- email and phone are not primary keys
- guest users may have an anonymous Supabase identity
- registered users may later upgrade the same identity

Required account information for registered customers:

- full name
- phone
- Gmail/email
- basic delivery/location information

Do not use phone number as identity.

---

# 14. `customer_addresses`

Purpose: saved/default customer delivery addresses.

Suggested fields:

```text
id                  UUID PK
customer_id         UUID FK -> customer_profiles.id
label               TEXT
recipient_name      TEXT NOT NULL
phone               TEXT NOT NULL
division            TEXT NOT NULL
district            TEXT NOT NULL
area                TEXT NOT NULL
full_address        TEXT NOT NULL
landmark            TEXT
latitude            NUMERIC
longitude           NUMERIC
is_default          BOOLEAN NOT NULL DEFAULT false
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Required delivery fields:

- recipient name
- phone
- division
- district/city
- area/thana
- full address

Optional:

- landmark
- map location

Do not require:

- NID
- postal code unless actually required
- country field for a Bangladesh-only V1
- manual GPS coordinates
- ward number unless required
- mandatory address type

Map coordinates are private customer delivery information and must not be publicly exposed.

---

# 15. `categories`

Suggested fields:

```text
id              UUID PK
name            TEXT NOT NULL
slug            TEXT UNIQUE NOT NULL
description     TEXT
image_url       TEXT
is_active       BOOLEAN NOT NULL DEFAULT true
sort_order      INTEGER NOT NULL DEFAULT 0
created_at      TIMESTAMPTZ NOT NULL
updated_at      TIMESTAMPTZ NOT NULL
```

Categories must be data-driven.

Do not hardcode the catalog into frontend source code.

---

# 16. `products`

Suggested fields:

```text
id                       UUID PK
category_id              UUID FK -> categories.id
name                     TEXT NOT NULL
slug                     TEXT UNIQUE NOT NULL
description              TEXT
base_price               NUMERIC(12,2) NOT NULL
offer_price              NUMERIC(12,2)
status                   TEXT NOT NULL
availability             TEXT NOT NULL
has_variations           BOOLEAN NOT NULL DEFAULT false
requestable              BOOLEAN NOT NULL DEFAULT true
stock_quantity           INTEGER
low_stock_threshold      INTEGER
display_love_count       INTEGER NOT NULL DEFAULT 0
created_at               TIMESTAMPTZ NOT NULL
updated_at               TIMESTAMPTZ NOT NULL
```

Recommended states:

```text
status:
DRAFT
ACTIVE
ARCHIVED

availability:
AVAILABLE
UNAVAILABLE
REQUESTABLE
```

Rules:

- exact stock quantity is admin-only
- customers must not see exact stock
- archived products should not appear in normal storefront listings
- products may remain visible while unavailable
- requestable products can be requested even when currently unavailable
- `offer_price` is nullable
- effective price must be calculated server-side
- `display_love_count` is customer-facing social proof and must remain semantically separate from actual love events

---

# 17. `product_variations`

Suggested fields:

```text
id                  UUID PK
product_id          UUID FK -> products.id
name                TEXT NOT NULL
sku                 TEXT
price               NUMERIC(12,2)
offer_price         NUMERIC(12,2)
description         TEXT
stock_quantity      INTEGER
availability        TEXT NOT NULL
is_active           BOOLEAN NOT NULL DEFAULT true
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Rules:

- variation price is authoritative when a product has variations
- variation stock is authoritative for that variation
- variation can have its own image
- base product details may be copied into a new variation initially
- admin can edit variation details separately
- SKU may be nullable for V1

---

# 18. `product_images`

Suggested fields:

```text
id              UUID PK
product_id      UUID FK -> products.id
variation_id    UUID FK -> product_variations.id NULL
storage_path    TEXT NOT NULL
alt_text        TEXT NOT NULL
sort_order      INTEGER NOT NULL DEFAULT 0
is_primary      BOOLEAN NOT NULL DEFAULT false
created_at      TIMESTAMPTZ NOT NULL
```

Rules:

- raw images are stored in object storage, not PostgreSQL
- PostgreSQL stores metadata/reference
- image file names must not be trusted
- uploaded files must be validated
- image dimensions and size limits should be enforced
- images should be optimized for web delivery

---

# 19. `carts`

Suggested fields:

```text
id              UUID PK
customer_id     UUID FK -> customer_profiles.id
status          TEXT NOT NULL
created_at      TIMESTAMPTZ NOT NULL
updated_at      TIMESTAMPTZ NOT NULL
```

Possible states:

```text
ACTIVE
CONVERTED
ABANDONED
```

Anonymous customers should use Supabase Anonymous Auth identity rather than a custom plaintext session token.

A cart is not an order.

---

# 20. `cart_items`

Suggested fields:

```text
id                    UUID PK
cart_id               UUID FK -> carts.id
product_id            UUID FK -> products.id
variation_id          UUID FK -> product_variations.id NULL
quantity              INTEGER NOT NULL
unit_price_snapshot   NUMERIC(12,2)
created_at            TIMESTAMPTZ NOT NULL
updated_at            TIMESTAMPTZ NOT NULL
```

Rules:

- quantity must be positive
- unit price snapshot is for UI/history support only
- server revalidates current price before final confirmation
- server revalidates availability before final order creation

---

# 21. `conversations`

Purpose: persistent customer/admin conversation.

Suggested fields:

```text
id                         UUID PK
customer_id                UUID FK -> customer_profiles.id
is_active                  BOOLEAN NOT NULL DEFAULT true
customer_access_expires_at TIMESTAMPTZ
admin_retention_until      TIMESTAMPTZ
created_at                 TIMESTAMPTZ NOT NULL
updated_at                 TIMESTAMPTZ NOT NULL
closed_at                  TIMESTAMPTZ
```

Rules:

- one customer may have only one active conversation
- a conversation can contain multiple order contexts over time
- conversation must NOT have a direct one-to-one `order_id`
- customer access is limited by the business retention/access rule
- admin/business retention is separate
- historical order contexts remain linked to the same conversation

A partial unique index should enforce:

```text
UNIQUE(customer_id) WHERE is_active = true
```

---

# 22. `order_contexts`

Purpose: separate individual purchase discussions inside the same customer conversation.

Suggested fields:

```text
id               UUID PK
conversation_id  UUID FK -> conversations.id
status           TEXT NOT NULL
created_at       TIMESTAMPTZ NOT NULL
updated_at       TIMESTAMPTZ NOT NULL
closed_at        TIMESTAMPTZ
```

States:

```text
ACTIVE
FINALIZED
CANCELLED
EXPIRED
```

Rules:

- one active order context per customer at a time
- one conversation may contain many historical contexts
- a context represents one logical purchase attempt
- product requests and offers should be associated with the context
- final order is created from the finalized context

This separation is critical.

```text
Customer
   |
   v
Conversation
   |
   +--> Order Context A --> Order A
   |
   +--> Order Context B --> Order B
   |
   +--> Order Context C --> Order C
```

---

# 23. `messages`

Suggested fields:

```text
id                  UUID PK
conversation_id     UUID FK -> conversations.id
order_context_id    UUID FK -> order_contexts.id NULL
sender_type         TEXT NOT NULL
sender_customer_id  UUID FK -> customer_profiles.id NULL
sender_admin_id     UUID FK -> admin_users.id NULL
message_type        TEXT NOT NULL
content             TEXT
attachment_path     TEXT
is_read             BOOLEAN NOT NULL DEFAULT false
created_at          TIMESTAMPTZ NOT NULL
```

Possible sender types:

```text
CUSTOMER
ADMIN
SYSTEM
```

Possible message types:

```text
TEXT
IMAGE
SYSTEM_EVENT
```

Rules:

- messages are append-only
- customer messages cannot be edited after creation
- admin messages cannot be edited after creation
- do not render arbitrary HTML from message content
- attachments must be separately validated
- messages must preserve their order context when applicable
- system messages may communicate state changes

---

# 24. `offers`

Purpose: bargain negotiation.

Suggested fields:

```text
id                  UUID PK
conversation_id     UUID FK -> conversations.id
order_context_id    UUID FK -> order_contexts.id
offered_by          TEXT NOT NULL
offered_amount      NUMERIC(12,2) NOT NULL
status              TEXT NOT NULL
parent_offer_id     UUID FK -> offers.id NULL
expires_at          TIMESTAMPTZ
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Possible statuses:

```text
PENDING
COUNTERED
ACCEPTED
REJECTED
EXPIRED
CANCELLED
```

Rules:

- bargain applies to product subtotal
- delivery charge is not discounted
- discount cannot exceed product subtotal
- final agreed amount must be stored
- server validates bargain settings
- frontend cannot force an accepted offer

---

# 25. `product_requests`

Purpose: customer request for an unavailable/requestable product.

Suggested fields:

```text
id                  UUID PK
conversation_id     UUID FK -> conversations.id
order_context_id    UUID FK -> order_contexts.id
product_id          UUID FK -> products.id
variation_id        UUID FK -> product_variations.id NULL
quantity            INTEGER NOT NULL
status              TEXT NOT NULL
admin_note          TEXT
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

Possible statuses:

```text
PENDING
ACCEPTED
REJECTED
CANCELLED
```

Rules:

- request does not reserve stock
- request does not guarantee sourcing
- Rushayat decides whether to source based on quantity, price, and cost
- customer can remove the request before final confirmation where allowed

---

# 26. `orders`

Suggested fields:

```text
id                         UUID PK
order_number               TEXT UNIQUE NOT NULL
customer_id                UUID FK -> customer_profiles.id
order_context_id           UUID FK -> order_contexts.id
status                     TEXT NOT NULL
subtotal                   NUMERIC(12,2) NOT NULL
discount_amount            NUMERIC(12,2) NOT NULL DEFAULT 0
delivery_charge            NUMERIC(12,2) NOT NULL
final_amount               NUMERIC(12,2) NOT NULL
customer_note              TEXT
no_return_acknowledged_at  TIMESTAMPTZ
confirmed_at               TIMESTAMPTZ
paid_at                    TIMESTAMPTZ
cancelled_at               TIMESTAMPTZ
cancellation_reason        TEXT
created_at                 TIMESTAMPTZ NOT NULL
updated_at                 TIMESTAMPTZ NOT NULL
```

Possible order states:

```text
PAYMENT_PENDING
PROCESSING
PACKED
SHIPPED
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
```

Do not add `PAID` as an order state merely to duplicate payment status.

Payment state belongs to the payment subsystem.

---

# 27. `order_items`

Suggested fields:

```text
id                       UUID PK
order_id                 UUID FK -> orders.id
product_id               UUID FK -> products.id NULL
variation_id             UUID FK -> product_variations.id NULL
product_name_snapshot    TEXT NOT NULL
variation_name_snapshot  TEXT
unit_price               NUMERIC(12,2) NOT NULL
quantity                 INTEGER NOT NULL
line_total               NUMERIC(12,2) NOT NULL
created_at               TIMESTAMPTZ NOT NULL
```

Rules:

- historical values are immutable
- line total must equal unit price × quantity
- deleted/archived products must not destroy historical order readability
- product references may be nullable if hard deletion ever becomes necessary

---

# 28. `delivery_addresses`

Purpose: immutable delivery-address snapshot for an order.

Suggested fields:

```text
id               UUID PK
order_id         UUID UNIQUE FK -> orders.id
recipient_name   TEXT NOT NULL
phone            TEXT NOT NULL
division         TEXT NOT NULL
district         TEXT NOT NULL
area             TEXT NOT NULL
full_address     TEXT NOT NULL
landmark         TEXT
latitude         NUMERIC
longitude        NUMERIC
created_at       TIMESTAMPTZ NOT NULL
```

This is NOT the customer's editable profile address.

Example:

```text
Customer Address
       |
       | copy at checkout
       v
Order Delivery Address Snapshot
       |
       v
historical and immutable
```

Changing a customer's default address later must not modify an existing order.

---

# 29. `payments`

Purpose: all payment attempts/allocations belonging to an order.

Suggested fields:

```text
id                    UUID PK
order_id              UUID FK -> orders.id
payment_method        TEXT NOT NULL
payment_purpose       TEXT NOT NULL
payment_status        TEXT NOT NULL
expected_amount       NUMERIC(12,2) NOT NULL
paid_amount           NUMERIC(12,2) NOT NULL DEFAULT 0
sender_bkash_number   TEXT
transaction_id        TEXT
verified_by           UUID FK -> admin_users.id NULL
verified_at           TIMESTAMPTZ
rejection_reason      TEXT
attempt_number        INTEGER NOT NULL
supersedes_payment_id UUID FK -> payments.id NULL
created_at            TIMESTAMPTZ NOT NULL
updated_at            TIMESTAMPTZ NOT NULL
```

Payment methods may include:

```text
BKASH
COD
```

Do not model partial payment as a single magical status if multiple payment records are clearer.

### Payment-attempt rule

`payments` represents individual payment attempts/allocations. A rejected manual bKash submission is historical evidence and MUST NOT be overwritten by a later submission. A resubmission creates a new payment row for the same payment purpose/allocation, with its own proof, status, timestamps, and verification metadata. The implementation may link the retry to the previous attempt (for example with `supersedes_payment_id`) but must preserve the full attempt history.

For outside-Dhaka partial payment, the server creates two payment allocations: delivery-charge bKash advance and product-amount COD remainder. The order may enter processing once the required bKash advance is verified; the COD remainder remains a pending collection obligation.


Example outside-Dhaka partial payment:

```text
Payment 1:
BKASH
Expected = Delivery Charge
Status = VERIFIED

Payment 2:
COD
Expected = Remaining Product Amount
Status = PENDING
```

This model also supports rejected bKash attempts followed by resubmission.

---

# 30. Payment Status Model

Recommended statuses:

```text
NOT_REQUIRED
PENDING
SUBMITTED
VERIFIED
REJECTED
```

Meaning:

- `NOT_REQUIRED`: this payment record does not require customer payment submission.
- `PENDING`: expected payment exists but has not been submitted.
- `SUBMITTED`: customer has submitted details/proof and admin verification is pending.
- `VERIFIED`: admin has accepted the payment.
- `REJECTED`: admin rejected the submission.

A rejected payment record should normally remain as historical evidence.

A new payment attempt may be created when the customer resubmits.

---

# 31. `payment_proofs`

Suggested fields:

```text
id              UUID PK
payment_id      UUID FK -> payments.id
storage_path    TEXT NOT NULL
file_name       TEXT NOT NULL
mime_type       TEXT NOT NULL
file_size       BIGINT NOT NULL
uploaded_at     TIMESTAMPTZ NOT NULL
deleted_at      TIMESTAMPTZ
```

Rules:

- payment screenshot is mandatory for manual bKash submission
- storage bucket is private
- customers can access only their own authorized proof
- admins can access proofs for authorized payment verification
- payment proof retention target is approximately 2 months
- payment proof deletion must not erase required payment metadata/audit history

---

# 32. `shipments`

Suggested fields:

```text
id                  UUID PK
order_id            UUID FK -> orders.id
courier_name        TEXT NOT NULL DEFAULT 'CarryBee'
consignment_id      TEXT
delivery_area       TEXT
delivery_charge     NUMERIC(12,2) NOT NULL
status              TEXT NOT NULL
shipped_at          TIMESTAMPTZ
delivered_at        TIMESTAMPTZ
failure_reason      TEXT
return_reason       TEXT
created_at          TIMESTAMPTZ NOT NULL
updated_at          TIMESTAMPTZ NOT NULL
```

V1:

- courier = CarryBee
- shipment creation/update is manual
- tracking/consignment ID is manually entered
- no CarryBee API dependency

Future:

```text
ShipmentService
      |
      +--> ManualShipmentAdapter
      |
      +--> CarryBeeAdapter (future)
```

The domain model must not depend directly on an external API.

---

# 33. `product_loves`

Suggested fields:

```text
id              UUID PK
product_id      UUID FK -> products.id
customer_id     UUID FK -> customer_profiles.id
created_at      TIMESTAMPTZ NOT NULL
```

Rules:

- one love per customer per product
- anonymous Supabase users can participate
- actual love events are separate from `display_love_count`
- customer-facing count may be based on actual events plus approved display configuration
- never label purchase/request counts as Love counts

---

# 34. `wishlist_items`

Suggested fields:

```text
id              UUID PK
customer_id     UUID FK -> customer_profiles.id
product_id      UUID FK -> products.id
created_at      TIMESTAMPTZ NOT NULL
```

Constraint:

```text
UNIQUE(customer_id, product_id)
```

Wishlist is private.

Wishlist and Love are different concepts:

```text
Love      = public social reaction
Wishlist  = private save-for-later
```

---

# 35. `product_views`

Suggested fields:

```text
id              UUID PK
customer_id     UUID FK -> customer_profiles.id NULL
product_id      UUID FK -> products.id
created_at      TIMESTAMPTZ NOT NULL
```

Purpose:

- product popularity analysis
- recent-viewed products
- future personalization
- business analytics

Do not build ML recommendations from this table in V1.

---

# 36. `search_events`

Suggested fields:

```text
id              UUID PK
customer_id     UUID FK -> customer_profiles.id NULL
search_query    TEXT NOT NULL
created_at      TIMESTAMPTZ NOT NULL
```

Use PostgreSQL search/relevance mechanisms rather than an AI recommendation system.

Raw detailed search history should not be retained forever without a business reason.

---

# 37. `notifications`

Suggested fields:

```text
id                 UUID PK
customer_id        UUID FK -> customer_profiles.id NULL
admin_id           UUID FK -> admin_users.id NULL
title              TEXT NOT NULL
message            TEXT NOT NULL
notification_type  TEXT NOT NULL
reference_type     TEXT
reference_id       UUID
is_read            BOOLEAN NOT NULL DEFAULT false
created_at         TIMESTAMPTZ NOT NULL
```

A notification must never be the authoritative business record.

It points to the authoritative entity.

---

# 38. `audit_logs`

Suggested fields:

```text
id            UUID PK
admin_id      UUID FK -> admin_users.id
action        TEXT NOT NULL
entity_type   TEXT NOT NULL
entity_id     UUID
old_data      JSONB
new_data      JSONB
ip_address    INET
created_at    TIMESTAMPTZ NOT NULL
```

Audit sensitive actions such as:

- admin login/security events where appropriate
- product price changes
- product availability changes
- stock changes
- order status changes
- payment verification/rejection
- bargain acceptance/rejection
- customer/account administrative actions
- shipment updates
- admin permission changes
- security/session revocation

Do not put passwords, TOTP secrets, payment PINs, or other sensitive secrets into audit logs.

---

# 39. `bargain_settings`

Suggested fields:

```text
id                       UUID PK
is_enabled               BOOLEAN NOT NULL DEFAULT false
minimum_cart_value       NUMERIC(12,2) NOT NULL
maximum_discount_amount  NUMERIC(12,2) NOT NULL
starts_at                TIMESTAMPTZ
ends_at                  TIMESTAMPTZ
created_by               UUID FK -> admin_users.id
created_at               TIMESTAMPTZ NOT NULL
updated_at               TIMESTAMPTZ NOT NULL
```

Rules:

```text
discount <= subtotal
delivery charge is excluded from discount
```

The active setting is read server-side.

Frontend tooltip behavior:

```text
if bargain is enabled:
    "We chat before you pay — bargain if you like!"

else:
    "We chat before you pay — ask us anything!"
```

Never hardcode the bargain-enabled message.

---

# 40. Tables Explicitly NOT Required for V1

Do not create tables merely because they sound useful.

V1 does not require:

```text
customer_sessions
coupons
promo_codes
recommendation_models
chatbot_conversations
chatbot_messages
stock_reservations
return_requests
refunds
exchange_requests
delivery_rate_history
```

Some may be added later if actual business requirements justify them.

---

# 41. Relationship Overview

```text
admin_users
    |
    +---- audit_logs
    +---- payments (verified_by)
    +---- bargain_settings
    +---- admin_sessions

customer_profiles
    |
    +---- customer_addresses
    +---- carts
    +---- conversations
    +---- orders
    +---- product_loves
    +---- wishlist_items
    +---- product_views
    +---- search_events
    +---- notifications

categories
    |
    +---- products
              |
              +---- product_variations
              +---- product_images
              +---- product_loves
              +---- wishlist_items
              +---- product_views

carts
    |
    +---- cart_items
             |
             +---- products
             +---- product_variations

conversations
    |
    +---- order_contexts
              |
              +---- messages
              +---- offers
              +---- product_requests
              +---- orders
                       |
                       +---- order_items
                       +---- delivery_addresses
                       +---- payments
                       |       |
                       |       +---- payment_proofs
                       |
                       +---- shipments
```

---

# 42. Important Database Constraints

The implementation should enforce, where PostgreSQL can safely enforce them:

## Quantity

```text
quantity > 0
```

## Prices

```text
price >= 0
discount >= 0
delivery_charge >= 0
```

## Bargain

```text
maximum_discount_amount >= 0
minimum_cart_value >= 0
```

## Stock

```text
stock_quantity >= 0
```

## Product price

```text
offer_price IS NULL OR offer_price >= 0
```

If an offer price is used, the business layer must ensure it does not violate the intended pricing model.

---

# 43. Index Strategy

Indexes must support real query patterns.

Recommended indexes:

## Products

```text
products(category_id)
products(status, availability)
products(created_at)
products(slug)
```

## Variations

```text
product_variations(product_id)
product_variations(product_id, is_active)
```

## Images

```text
product_images(product_id, sort_order)
product_images(variation_id, sort_order)
```

## Carts

```text
carts(customer_id, status)
cart_items(cart_id)
```

## Conversations

```text
conversations(customer_id, is_active)
messages(conversation_id, created_at)
```

## Order contexts

```text
order_contexts(conversation_id, status)
```

## Orders

```text
orders(customer_id, created_at)
orders(status, created_at)
orders(order_context_id)
```

## Order items

```text
order_items(order_id)
order_items(product_id)
```

## Offers

```text
offers(order_context_id, created_at)
```

## Product requests

```text
product_requests(status, created_at)
product_requests(order_context_id)
```

## Payments

```text
payments(order_id)
payments(payment_status, created_at)
```

## Shipments

```text
shipments(order_id)
shipments(status, created_at)
```

## Notifications

```text
notifications(customer_id, is_read, created_at)
notifications(admin_id, is_read, created_at)
```

## Analytics

```text
product_views(product_id, created_at)
product_views(customer_id, created_at)
search_events(customer_id, created_at)
```

## Audit

```text
audit_logs(admin_id, created_at)
audit_logs(entity_type, entity_id, created_at)
```

Do not add indexes blindly. Every index has storage and write overhead.

---

# 44. Transaction Boundaries

The following operations should use database transactions.

## Final Order Creation

```text
Validate context
    ↓
Validate products
    ↓
Validate current prices
    ↓
Validate availability
    ↓
Validate bargain
    ↓
Validate delivery charge
    ↓
Validate address
    ↓
Validate no-return acknowledgement
    ↓
Create order
    ↓
Create order items
    ↓
Create delivery snapshot
    ↓
Create required payment records
    ↓
Update order context
    ↓
Commit
```

If a required operation fails, the transaction must roll back.

---

# 45. Stock Deduction

Stock must not be decremented when:

- product is added to cart
- customer enters chat
- bargain begins
- customer submits an offer

Stock is decremented only at the defined final processing point.

The exact deduction operation must use a transaction/atomic update so concurrent admin/order operations cannot produce negative stock.

Conceptually:

```sql
UPDATE product_variations
SET stock_quantity = stock_quantity - :quantity
WHERE id = :variation_id
  AND stock_quantity >= :quantity;
```

Then verify that exactly one row was updated.

If not, the operation fails and the order-processing flow must handle the shortage.

---

# 46. Price Validation

The frontend may display a price, but it is not authoritative.

At final confirmation:

```text
Client cart
    ↓
Server loads product/variation
    ↓
Server calculates effective price
    ↓
Server compares against cart snapshot
    ↓
If changed:
    return explicit price-change response
else:
    continue
```

Never silently replace a customer's visible price.

---

# 47. Delivery Charge Architecture

Delivery charge varies by delivery location/area.

The charge is a business-controlled value.

V1 should support a server-side delivery-charge calculation/configuration mechanism without forcing a paid courier API.

The final charge must be:

```text
validated server-side
stored on order
stored on shipment
not recalculated from historical data later
```

Do not trust a customer-supplied delivery charge.

A future `delivery_rates` or equivalent configuration table may be introduced if Rushayat needs systematic area-based pricing.

Until then, the architecture should keep delivery-charge calculation isolated behind a service boundary:

```text
DeliveryChargeService
        |
        +--> Manual/Configured Rate Logic
        |
        +--> Future Courier/Rate API Adapter
```

---

# 48. Payment Architecture

Payment must be modeled as a domain, not as a single `orders.payment_method` column.

```text
Order
  |
  +--> Payment 1
  |
  +--> Payment 2
  |
  +--> Payment 3 (if needed)
```

This supports:

- full bKash
- full COD
- outside-Dhaka delivery-charge advance + COD
- rejected bKash attempt
- corrected/resubmitted payment

The frontend cannot directly mark a payment as verified.

Only authorized backend/admin operations may transition:

```text
SUBMITTED -> VERIFIED
SUBMITTED -> REJECTED
```

---

# 49. Manual bKash Flow

```text
Customer confirms order
        ↓
Server creates payment requirement
        ↓
Customer sees bKash Merchant instructions
        ↓
Customer pays manually
        ↓
Customer submits:
    sender bKash number
    transaction ID
    paid amount
    screenshot
        ↓
Server validates input
        ↓
Payment = SUBMITTED
        ↓
Admin notification
        ↓
Admin verifies
      /       \
     /         \
VERIFIED     REJECTED
```

Never request:

- bKash PIN
- bKash password
- OTP
- secret authentication codes

The merchant number/instructions should be configurable rather than hardcoded in business logic.

---

# 50. COD Architecture

Inside Dhaka:

```text
Customer confirms
    ↓
COD payment requirement
    ↓
Order processing
    ↓
CarryBee shipment
    ↓
Customer pays applicable COD amount
```

Outside Dhaka partial payment:

```text
Customer confirms
    ↓
Delivery charge payment requirement
    ↓
Manual bKash payment
    ↓
Admin verifies
    ↓
Remaining product amount = COD
    ↓
CarryBee shipment
```

The system must calculate the expected amounts server-side.

---

# 51. Payment Proof Security

Payment screenshots are sensitive business evidence.

Requirements:

- private storage bucket
- random storage path
- MIME validation
- file-size limit
- file-content validation
- image re-encoding where appropriate
- no executable file types
- no public listing
- signed/authorized access only
- retention cleanup around 2 months
- payment metadata retained according to business/legal requirements

---

# 52. Delivery Architecture

V1 uses manual CarryBee operations.

```text
Order
  ↓
Admin creates shipment
  ↓
CarryBee consignment ID entered
  ↓
Admin updates shipment status
  ↓
Customer sees approved status
```

Future abstraction:

```text
ShipmentService
      |
      +--> ManualAdapter
      |
      +--> CarryBeeAdapter
```

The order domain must not call CarryBee-specific APIs directly.

---

# 53. Chat Architecture

Chat is a first-class business domain.

```text
Customer
   |
   v
Conversation
   |
   +--> Order Context
   |      |
   |      +--> Messages
   |      +--> Offers
   |      +--> Product Requests
   |
   +--> Later Order Context
          |
          +--> Messages
          +--> Offers
```

Realtime:

```text
PostgreSQL
    |
Supabase Realtime
    |
Customer/Admin UI
```

Database remains authoritative.

If realtime disconnects:

```text
Reconnect
    ↓
Fetch latest messages
    ↓
Restore UI state
```

---

# 54. Chat Access and Retention

Customer-facing access:

```text
30 days
```

Admin/business message retention:

```text
at least 2 months
```

Structured paid order/payment records:

```text
retain long-term as required by business/legal requirements
```

Do not confuse:

```text
customer access expiration
```

with:

```text
data deletion
```

A customer losing access after 30 days does not automatically mean the business database must delete all conversation evidence.

---

# 55. Customer Authentication Architecture

## Guest

Use:

```text
Supabase Anonymous Auth
```

This gives the guest a real authenticated identity without forcing signup.

Benefits:

- RLS can identify the guest
- cart can be associated with the identity
- wishlist/love can be associated with the identity
- conversation/order context can be associated with the identity
- guest-to-account conversion can preserve identity

## Registered Customer

Supported options:

```text
Google OAuth
Email/password
```

Phone is contact information, not authentication identity.

---

# 56. Guest-to-Account Upgrade

The preferred flow:

```text
Anonymous Supabase User
        |
        v
Guest browses
        |
        +--> cart
        +--> wishlist
        +--> love
        +--> conversation
        +--> order context
        |
        v
Customer chooses account
        |
        v
Same logical Supabase identity upgraded/linked
        |
        v
Existing relevant data remains associated
```

Do not create a second customer record unnecessarily.

If the final Supabase implementation requires identity migration/linking details, that logic must be tested before production.

---

# 57. Authorization Model

Authentication answers:

> Who are you?

Authorization answers:

> Are you allowed to do this?

Both are required.

## Customer

A customer may access only data belonging to their authenticated identity.

Examples:

```text
own cart
own wishlist
own love records
own conversations
own order contexts
own orders
own payment submissions
own authorized payment proofs
own addresses
```

## Admin

An active authorized admin may access business administration resources according to role.

Every admin API must verify authorization server-side.

---

# 58. Supabase RLS Strategy

RLS must be enabled on customer/business tables exposed through Supabase access paths.

Conceptual policies:

## Customer-Owned Rows

```text
customer_id = authenticated user's customer identity
```

## Admin Rows

```text
authenticated user maps to active admin_users record
```

Do not assume that hiding a page or route provides security.

RLS and server-side authorization must enforce the boundary.

---

# 59. Service Role Key

The Supabase service-role key is highly privileged.

Rules:

- never expose it to the browser
- never prefix it as a public client environment variable
- never commit it to Git
- use it only in trusted server environments
- minimize code paths that require it
- audit its usage

Public client keys and service-role keys must be clearly separated.

---

# 60. API Architecture

Use domain-oriented APIs.

Example conceptual routes:

```text
/api/products
/api/products/[id]
/api/cart
/api/cart/items
/api/order-contexts
/api/orders
/api/orders/[id]
/api/conversations
/api/conversations/[id]/messages
/api/offers
/api/product-requests
/api/payments
/api/payments/[id]/submit
/api/payments/[id]/verify
/api/shipments
/api/admin/*
```

Exact route naming may be refined during implementation, but business boundaries must remain clear.

---

# 61. API Rules

Every API endpoint must define:

```text
authentication requirement
authorization requirement
input schema
business validation
database operation
success response
failure response
```

Use schema validation such as Zod or an equivalent trusted TypeScript validation library if included in the final dependency set.

Do not accept arbitrary JSON and blindly insert it into PostgreSQL.

---

# 62. Example API Contract — Add to Cart

```text
POST /api/cart/items
```

Input:

```json
{
  "productId": "uuid",
  "variationId": "uuid-or-null",
  "quantity": 2
}
```

Server:

1. authenticate customer
2. validate UUIDs
3. validate quantity
4. load product/variation
5. verify product is allowed in cart
6. create/update cart item
7. store price snapshot
8. return cart state

The client does not choose the authoritative price.

---

# 63. Example API Contract — Finalize Order

```text
POST /api/orders
```

Input should contain only customer selections/intent, such as:

```json
{
  "orderContextId": "uuid",
  "addressId": "uuid",
  "paymentPlan": "FULL_BKASH",
  "noReturnAcknowledged": true,
  "customerNote": "..."
}
```

The server calculates:

```text
subtotal
discount
delivery charge
final amount
required payment records
```

Do not accept:

```text
finalAmount
trustedDiscount
trustedDeliveryCharge
```

as authoritative client values.

---

# 64. Example API Contract — Payment Submission

```text
POST /api/payments/[id]/submit
```

Input:

```text
senderBkashNumber
transactionId
paidAmount
paymentProof
```

Server:

1. authenticate customer
2. verify payment belongs to customer's order
3. verify payment is in an allowed state
4. validate amount
5. validate transaction ID format
6. validate sender number
7. validate uploaded file
8. upload proof privately
9. mark payment `SUBMITTED`
10. notify admins
11. audit if appropriate

---

# 65. Example API Contract — Admin Payment Verification

```text
POST /api/admin/payments/[id]/verify
```

Requirements:

```text
authenticated admin
active admin account
authorized role
valid payment state
```

Server operation:

```text
SUBMITTED
   |
   +--> VERIFIED
   |
   +--> REJECTED
```

On rejection:

```text
rejection_reason required
```

Do not allow arbitrary frontend status values.

---

# 66. Business Rule: Final Amount

The authoritative formula is:

```text
final_amount =
    subtotal
    - discount_amount
    + delivery_charge
```

Constraints:

```text
discount_amount >= 0
discount_amount <= subtotal
delivery_charge >= 0
final_amount >= 0
```

The server must calculate this.

---

# 67. Business Rule: Bargain

Bargain validation must confirm:

```text
bargain enabled
AND
cart subtotal >= minimum_cart_value
AND
discount <= maximum_discount_amount
AND
discount <= subtotal
AND
offer belongs to active order context
```

Delivery charge must not be discounted.

---

# 68. Business Rule: No-Return Acknowledgement

Before final confirmation:

```text
customer must explicitly acknowledge:
"I understand that this order is non-returnable."
```

Store:

```text
orders.no_return_acknowledged_at
```

This is an evidence record.

It does not by itself guarantee legal sufficiency; applicable Bangladesh consumer/digital-commerce requirements must be checked before launch.

---

# 69. Order Status vs Payment Status vs Shipment Status

These are independent state machines.

```text
ORDER
PAYMENT_PENDING
PROCESSING
PACKED
SHIPPED
OUT_FOR_DELIVERY
DELIVERED
CANCELLED
```

```text
PAYMENT
NOT_REQUIRED
PENDING
SUBMITTED
VERIFIED
REJECTED
```

```text
SHIPMENT
NOT_SHIPPED
SHIPPED
OUT_FOR_DELIVERY
DELIVERED
FAILED
RETURNED
```

Do not collapse all three into one status field.

---

# 70. State Transition Rules

State transitions must be explicit.

Example:

```text
PAYMENT_PENDING
        |
        v
PROCESSING
        |
        v
PACKED
        |
        v
SHIPPED
        |
        v
OUT_FOR_DELIVERY
        |
        v
DELIVERED
```

Cancellation:

```text
Before payment boundary:
    cancellation may be allowed

After payment:
    customer self-cancellation is not allowed
```

The exact state-transition matrix must be encoded in backend domain logic and tested.

---

# 71. Failed / Returned COD Parcels

The technical architecture must support a future business policy but must NOT invent one.

Possible business policies remain:

- future bKash advance requirement
- free re-attempt
- penalty/blacklist
- no penalty

Until Rushayat chooses a policy:

```text
Do not implement automatic customer blacklisting.
Do not invent a penalty.
```

The database may record:

```text
shipment failure
return reason
```

without automatically changing customer eligibility.

---

# 72. Product Search Architecture

Use PostgreSQL search capabilities for V1.

Possible implementation:

```text
product searchable fields
        ↓
PostgreSQL text search / tsvector
        ↓
relevance ranking
        ↓
category/filter constraints
        ↓
rule-based ordering
```

No LLM is required.

---

# 73. Recommendation Architecture

V1 recommendation is rule-based.

Potential signals:

```text
search match
same category
recently viewed
wishlist
love
global popularity
```

Individual signals must remain separate from global aggregate signals.

Do not use:

```text
Customer A's personal search history
```

to directly expose personalized information to:

```text
Customer B
```

Future ML recommendations may be introduced only after enough real behavioral data exists.

---

# 74. Analytics Architecture

Business analytics should primarily use PostgreSQL data.

Examples:

```text
sales
orders
product performance
views
loves
wishlist
requests
funnel
payment verification
delivery outcomes
```

Example funnel:

```text
Product View
    ↓
Add to Cart
    ↓
Chat
    ↓
Bargain
    ↓
Final Confirmation
    ↓
Payment Submitted
    ↓
Payment Verified
    ↓
Processing
    ↓
Delivered
```

Do not introduce a complex analytics warehouse in V1.

---

# 75. Notifications Architecture

Notifications are generated from business events.

Example:

```text
Payment Submitted
      ↓
Create admin notification
```

```text
Payment Rejected
      ↓
Create customer notification
      ↓
Add system message to conversation
```

Notifications should reference the source entity.

They must not become the source of truth.

---

# 76. Storage Architecture

## Product Images

Recommended:

```text
product-images/{product-id}/{random-file-name}
```

## Payment Proofs

Recommended:

```text
payment-proofs/{payment-id}/{random-file-name}
```

Never use a user-provided filename as the storage path.

---

# 77. Upload Security Pipeline

```text
Upload request
     ↓
Authentication
     ↓
Authorization
     ↓
File size validation
     ↓
MIME/type validation
     ↓
Magic-byte/content validation
     ↓
Image decode
     ↓
Re-encode/normalize when applicable
     ↓
Random storage name
     ↓
Private/public bucket according to file class
```

Reject:

- executable files
- unexpected MIME types
- oversized files
- malformed images
- suspicious content

---

# 78. Security Headers

The application should configure appropriate security headers, including where applicable:

```text
Content-Security-Policy
Strict-Transport-Security
X-Content-Type-Options
Referrer-Policy
Permissions-Policy
Frame protections
```

Exact header values must be tested against:

- Next.js
- Supabase
- image delivery
- OAuth callbacks
- realtime connections

Do not deploy a CSP that breaks required functionality.

---

# 79. CSRF Protection

If cookie-based authenticated operations are used:

- use secure cookie attributes
- use appropriate SameSite policy
- verify the final Next.js architecture's CSRF characteristics
- add explicit CSRF protection where the architecture requires it

Do not claim that SameSite alone solves every CSRF scenario.

---

# 80. XSS Protection

Chat content and customer/admin text must be treated as untrusted.

Rules:

- render plain text by default
- do not use unsafe HTML rendering
- sanitize any deliberately supported rich text
- escape user-generated content
- validate URLs before rendering clickable links

---

# 81. SQL Injection Protection

Never construct SQL by concatenating user input.

Use:

- Supabase query builders
- parameterized SQL
- safe ORM/query mechanisms

Any raw SQL must be parameterized.

---

# 82. Rate Limiting

Rate limiting is required for sensitive operations.

Priority endpoints:

```text
admin login
admin 2FA verification
password reset
payment submission
message submission
offer submission
product request
file upload
suspicious high-frequency API calls
```

The exact mechanism may depend on the chosen hosting/runtime.

If a free-tier rate-limit service is used, verify its current limits and terms before implementation.

---

# 83. Secrets Management

Secrets must exist only in secure environment configuration.

Examples:

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
GOOGLE_OAUTH_CLIENT_ID
GOOGLE_OAUTH_CLIENT_SECRET
ADMIN_TOTP_SECRET (if application-managed)
```

Never commit:

```text
.env
.env.local
service-role keys
OAuth secrets
TOTP secrets
private tokens
```

Public browser variables must be explicitly marked/configured as public.

---

# 84. Environment Separation

At minimum:

```text
development
preview/staging
production
```

Recommended:

```text
Local development
    ↓
Preview/staging
    ↓
Production
```

Production secrets must not be reused casually in local development.

A separate staging Supabase project is preferred if the free-tier limits and project availability support it.

---

# 85. Error Handling

Client response:

```text
safe and user-friendly
```

Server logs:

```text
diagnostic detail
```

Never expose:

- stack traces
- SQL errors
- service-role details
- internal paths
- secret names/values
- private storage URLs
- sensitive payment information

Example:

```text
Customer:
"Something went wrong. Please try again."

Server:
structured diagnostic event
```

---

# 86. Logging Policy

Structured logs may include:

```text
request ID
route
timestamp
status
latency
error category
safe entity ID
```

Do NOT log raw:

- passwords
- OTPs
- bKash PINs
- payment screenshots
- secret keys
- unnecessary personal data

---

# 87. Admin Security

Admin authentication must require:

```text
Email
+
Password
+
TOTP 2FA
```

First-time setup:

```text
Admin account
    ↓
2FA setup
    ↓
QR code
    ↓
Authenticator app
    ↓
Verification code
    ↓
Recovery codes
```

Requirements:

- no public admin signup
- login rate limiting
- secure session handling
- session revocation
- backup recovery codes
- active-session management
- server-side role verification

---

# 88. Admin Active Sessions

Admin security settings should expose:

```text
device/browser
last active
created time
current session
revoke
logout all other sessions
```

Session identifiers must not be stored in plaintext if application-managed session records are used.

---

# 89. Admin Authorization

Every admin operation must verify:

```text
authenticated
AND
admin record exists
AND
admin is active
AND
role is allowed
```

Never rely only on:

```text
/admin
```

route visibility.

A user who manually requests:

```text
/api/admin/products/delete
```

must still fail without authorization.

---

# 90. RLS Threat Model

RLS should prevent:

```text
Customer A reading Customer B's orders
Customer A reading Customer B's messages
Customer A reading Customer B's payment proofs
Customer A modifying product prices
Customer A modifying payment status
Customer A accessing admin data
Anonymous user accessing another anonymous user's private data
```

RLS policies must be tested explicitly.

---

# 91. STRIDE Threat Model

## Spoofing

Threats:

- stolen sessions
- unauthorized admin login
- fake customer identity

Controls:

- Supabase Auth
- secure sessions
- admin 2FA
- rate limiting
- session revocation

## Tampering

Threats:

- modifying prices
- changing order totals
- changing payment status
- modifying messages

Controls:

- server-side business logic
- RLS
- append-only messages
- audit logs
- immutable order snapshots

## Repudiation

Threats:

- dispute about payment or bargain
- admin claims an action was not performed

Controls:

- payment records
- payment proofs
- message history
- timestamps
- audit logs

## Information Disclosure

Threats:

- payment screenshot leakage
- address leakage
- customer order leakage
- admin data exposure

Controls:

- private storage
- RLS
- authorization
- minimal logging
- least privilege

## Denial of Service

Threats:

- spam messages
- payment submission spam
- login brute force
- file upload abuse

Controls:

- rate limiting
- file size limits
- authentication
- abuse detection where appropriate

## Elevation of Privilege

Threats:

- customer accessing admin APIs
- inactive admin retaining access
- staff receiving owner-only capability

Controls:

- server-side roles
- RLS
- active-account checks
- least privilege
- audit logs

---

# 92. Data Privacy Principles

Collect only data needed for the business.

Avoid collecting:

- NID
- unnecessary GPS history
- unnecessary personal details
- payment secrets
- unrelated profile information

Exact map coordinates should be stored only when the customer chooses map-based delivery assistance and only for the delivery purpose.

---

# 93. Account Deletion Architecture

Account deletion must distinguish:

```text
authentication access
```

from:

```text
business records
```

When an account is deleted/disabled:

- remove or disable customer authentication access
- remove unnecessary personal data where appropriate
- retain legally/business-required order/payment records
- anonymize where appropriate
- do not destroy required financial evidence

Do not cascade-delete historical orders blindly.

---

# 94. Anonymous User Cleanup

A scheduled cleanup process may remove anonymous identities that are older than the defined retention threshold and have no active business records.

Do not delete an anonymous identity if it is associated with:

```text
active order
pending payment
required business record
```

Cleanup must be tested in staging first.

---

# 95. Backup Architecture

Initial strategy:

```text
Free scheduled PostgreSQL backup/export
```

Preferred conceptual process:

```text
Scheduled job
     ↓
Database export
     ↓
Encrypted/compressed backup
     ↓
Separate storage location
     ↓
Retention policy
```

A weekly `pg_dump`-style strategy may be used if it is operationally reliable.

A backup is not complete until restoration has been tested.

Minimum requirement:

```text
Backup creation
+
Backup verification
+
Restore test
```

Do not claim a backup system is reliable merely because the export job ran.

---

# 96. Recovery Objectives

V1 should explicitly document:

```text
What can be restored?
How far back can it be restored?
How long does restoration take?
Who performs restoration?
```

Because this is a small business system, recovery simplicity is more important than enterprise-grade distributed disaster recovery.

---

# 97. Performance Architecture

Priorities:

1. fast product browsing
2. optimized images
3. efficient database queries
4. pagination
5. minimal client JavaScript where possible
6. server rendering where useful
7. caching for safe public catalog data
8. realtime only where actually needed

Do not introduce Redis or a queue until actual requirements justify it.

---

# 98. Caching Rules

Safe candidates:

- public product catalog
- categories
- static content

Do not blindly cache:

- customer-specific cart
- payment status
- private chat
- admin data
- order state

Any cached business data must have a clear invalidation strategy.

---

# 99. Pagination

Do not load the entire database into the browser.

Pagination is required for:

- products at scale
- admin orders
- conversations
- messages where history becomes large
- customers
- audit logs
- analytics tables

The exact pagination strategy may use offset pagination initially and cursor pagination later if scale requires it.

---

# 100. Concurrency and Race Conditions

Critical race conditions include:

- two admins changing stock
- customer finalizing an item while stock changes
- two payment submissions
- two bargain responses
- duplicate order creation
- duplicate love reaction
- duplicate wishlist item
- two active conversations

Controls:

- unique constraints
- database transactions
- atomic updates
- server-side state validation
- idempotency where appropriate

---

# 101. Duplicate Order Protection

The final order endpoint should protect against double submission.

Possible mechanisms:

- idempotency key
- unique finalized context rule
- server-side state transition validation

A customer double-clicking “Confirm Order” must not create two orders.

---

# 102. Duplicate Love Protection

Use:

```text
UNIQUE(customer_id, product_id)
```

This is stronger than trusting a button state in the browser.

---

# 103. Duplicate Wishlist Protection

Use:

```text
UNIQUE(customer_id, product_id)
```

---

# 104. One Active Conversation

Database/application must enforce:

```text
one active conversation per customer
```

Do not rely only on UI behavior.

If two browser tabs attempt to create conversations concurrently, the database constraint must prevent duplicates.

---

# 105. One Active Order Context

Within the active conversation:

```text
one active order context per customer
```

This prevents simultaneous purchase negotiations.

Historical contexts remain accessible to admins.

---

# 106. API Error Model

Use a consistent error structure.

Example:

```json
{
  "error": {
    "code": "PRICE_CHANGED",
    "message": "One or more product prices changed.",
    "details": {}
  }
}
```

Client-facing messages must be safe.

Internal diagnostics should remain server-side.

---

# 107. Suggested Error Codes

Examples:

```text
AUTH_REQUIRED
FORBIDDEN
NOT_FOUND
VALIDATION_ERROR
PRICE_CHANGED
PRODUCT_UNAVAILABLE
INSUFFICIENT_STOCK
BARGAIN_NOT_AVAILABLE
BARGAIN_LIMIT_EXCEEDED
INVALID_PAYMENT_STATE
PAYMENT_ALREADY_VERIFIED
PAYMENT_REJECTED
ORDER_ALREADY_FINALIZED
CONVERSATION_EXPIRED
ACTIVE_CONVERSATION_EXISTS
UPLOAD_REJECTED
RATE_LIMITED
INTERNAL_ERROR
```

The final implementation may add codes as needed.

---

# 108. Domain Service Boundaries

Recommended services/modules:

```text
PricingService
StockService
CartService
ConversationService
OrderContextService
BargainService
OrderService
PaymentService
DeliveryChargeService
ShipmentService
NotificationService
UploadService
AnalyticsService
```

These are code-level modules, not separate network microservices.

---

# 109. Pricing Service

Responsibilities:

- determine effective product price
- determine variation price
- calculate subtotal
- validate bargain discount
- calculate final amount

It must not trust client-supplied totals.

---

# 110. Stock Service

Responsibilities:

- check availability
- check stock
- perform atomic deduction
- report insufficient stock
- low-stock detection

It must not reserve stock merely because a customer opened a cart.

---

# 111. Payment Service

Responsibilities:

- create payment requirement
- submit payment
- attach payment proof
- verify/reject payment
- calculate remaining payment obligations
- prevent invalid state transitions

It must not process bKash PIN/OTP.

---

# 112. Shipment Service

Responsibilities:

- create shipment record
- update shipment status
- store consignment ID
- store delivery charge
- expose customer-safe tracking state

It must hide courier-specific details behind an adapter boundary.

---

# 113. Notification Service

Responsibilities:

- create notifications
- create relevant system messages
- mark notifications read
- route customer/admin notification events

No notification should be treated as a substitute for updating the actual business record.

---

# 114. Audit Service

Responsibilities:

- create audit records for sensitive admin actions
- record before/after state where appropriate
- avoid sensitive secrets
- support investigation

Audit logging must not break the core business transaction unless the action cannot safely occur without the audit record.

---

# 115. Database Migration Strategy

All schema changes must be versioned migrations.

Never manually modify production schema without recording the change.

Migration workflow:

```text
Local migration
    ↓
Test
    ↓
Commit migration
    ↓
Staging
    ↓
Verify
    ↓
Production
```

Migrations must be repeatable and reviewable.

---

# 116. Seed Strategy

Development seed data may include:

- categories
- sample products
- sample variations
- test admin metadata
- test customer records

Seed data must never include real customer/payment information.

Production seed scripts must not overwrite real data.

---

# 117. Environment Variables

A documented `.env.example` must exist.

Example categories:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

SUPABASE_SERVICE_ROLE_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

ADMIN_SECURITY_SECRET=
```

Only variables genuinely required by the final implementation should be included.

Never place secrets in frontend-accessible variables.

---

# 118. Git Security

The repository must contain:

```text
.gitignore
.env.example
```

The repository must not contain:

```text
.env
.env.local
service credentials
private keys
payment credentials
real customer data
payment screenshots
production database dumps
```

Enable secret scanning where available.

---

# 119. Dependency Policy

Prefer:

- maintained packages
- small dependency footprint
- widely used packages
- official integrations

Before adding a package:

1. determine whether native Next.js/React/PostgreSQL/Supabase functionality is sufficient
2. verify maintenance status
3. check known vulnerabilities
4. assess bundle/runtime impact
5. avoid duplicate libraries solving the same problem

---

# 120. Testing Architecture

Testing is mandatory.

## Unit Tests

Critical domain logic:

- pricing
- bargain calculation
- state transitions
- stock validation
- payment state transitions
- delivery-charge calculation

## Integration Tests

Test:

- database operations
- RLS behavior
- order creation
- payment submission
- payment verification
- chat ownership
- admin authorization

## End-to-End Tests

At minimum, critical journeys should be covered:

```text
Browse → Cart → Chat → Confirm → Payment
```

and:

```text
Admin Login → Verify Payment → Process Order → Update Shipment
```

The exact e2e framework may be selected during implementation.

Manual exploratory testing remains required.

---

# 121. Security Testing

Required checks include:

- unauthorized admin API access
- cross-customer data access
- RLS bypass attempts
- invalid payment transitions
- price manipulation
- discount manipulation
- delivery-charge manipulation
- stock race conditions
- malicious file upload
- XSS payloads
- CSRF-sensitive actions
- brute-force login attempts
- direct object reference attacks
- session revocation behavior

---

# 122. Architecture Failure Handling

## Supabase unavailable

The application should fail gracefully.

Do not show false order/payment success.

## Realtime unavailable

Fall back to refresh/reconnect/polling.

## Storage upload failure

Do not create a successful payment submission that lacks its mandatory proof.

## Payment verification failure

Keep payment in a safe state and return a recoverable error.

## Order creation failure

Transaction must roll back.

## Shipment update failure

Do not falsely show a successful shipment transition.

---

# 123. Idempotency

Operations that may be repeated due to network retries should be designed for idempotency.

Important examples:

```text
final order creation
payment submission
payment verification
shipment creation
admin status update
```

The exact mechanism can vary by endpoint.

---

# 124. API Security Checklist

Every sensitive endpoint must answer:

```text
Who can call it?
What can they change?
What does the server re-read?
What database constraints protect it?
What happens if it is called twice?
What happens if the state changed between request and transaction?
What data is returned?
```

If these questions cannot be answered, the endpoint is not ready.

---

# 125. Cost Architecture

Initial target:

```text
৳0 / as close to zero as realistically possible
```

The architecture must avoid mandatory paid dependencies.

No V1 dependency on:

- paid bKash API
- paid CarryBee API
- paid SMS OTP
- paid AI API
- paid chatbot
- paid recommendation engine

Before launch, verify current:

- hosting free-tier limits
- Supabase free-tier limits
- storage limits
- database limits
- commercial-use terms
- authentication/provider terms
- email service limits if used
- analytics terms

Do not assume free-tier terms are permanent.

---

# 126. Future Integration Adapter Pattern

External systems must be isolated.

Example:

```text
PaymentService
    |
    +--> ManualBkashProvider
    |
    +--> FutureBkashGatewayProvider
```

```text
ShipmentService
    |
    +--> ManualCarryBeeProvider
    |
    +--> FutureCarryBeeApiProvider
```

This avoids rewriting the order/payment domain when APIs become affordable or available.

---

# 127. Domain Model vs External Provider

The internal model should describe Rushayat's business.

Do not let external provider terminology dominate the database.

Example:

```text
Internal:
payment
shipment
delivery charge
order

External:
bKash transaction
CarryBee consignment
```

Adapters translate between the two.

---

# 128. Security Rule: Frontend Is Hostile

Assume a malicious user can:

- modify JavaScript
- edit requests
- change prices
- change quantities
- call APIs directly
- skip UI steps
- replay requests
- manipulate hidden fields
- access routes manually

Therefore:

```text
UI restrictions are UX.
Server restrictions are security.
```

Both are required.

---

# 129. Security Rule: Never Trust Hidden Inputs

Never trust:

```text
hidden price
hidden discount
hidden stock
hidden role
hidden payment status
hidden delivery charge
hidden admin flag
```

Anything business-critical must be resolved server-side.

---

# 130. Security Rule: Historical Data

Once an order is finalized:

- product name snapshot must not change
- unit price must not change
- quantity must not change without an explicit controlled correction workflow
- delivery address snapshot must not change silently
- payment history must remain auditable

Do not use live product data to reconstruct historical orders.

---

# 131. Security Rule: Chat Evidence

Messages are business evidence.

Therefore:

- append-only
- timestamped
- associated with conversation
- associated with order context where applicable
- not silently edited
- not silently deleted

Admin deletion of abusive content, if ever needed, should be an explicit future moderation feature with auditability.

---

# 132. Data Flow — Customer Product Purchase

```text
Customer
  ↓
Product page
  ↓
Add to Cart
  ↓
Cart
  ↓
Server validates cart
  ↓
Create/activate Order Context
  ↓
Conversation
  ↓
Availability check
  ↓
Optional bargain
  ↓
Final confirmation
  ↓
Server revalidates:
  price
  stock
  bargain
  delivery charge
  address
  no-return acknowledgement
  ↓
Transaction
  ↓
Order + Order Items + Delivery Snapshot + Payment Requirements
```

---

# 133. Data Flow — Manual bKash

```text
Order
  ↓
Payment requirement
  ↓
Customer pays manually
  ↓
Submit transaction details
  ↓
Upload proof
  ↓
Payment SUBMITTED
  ↓
Admin notification
  ↓
Admin verification
  ↓
VERIFIED / REJECTED
```

---

# 134. Data Flow — Outside Dhaka Partial Payment

```text
Order total
    |
    +--> Delivery charge
    |       |
    |       +--> bKash payment
    |
    +--> Remaining product amount
            |
            +--> COD
```

Each payment obligation should be represented separately.

---

# 135. Data Flow — Admin Product Update

```text
Admin UI
   ↓
Admin authenticated?
   ↓
Role authorized?
   ↓
Validate product fields
   ↓
Update PostgreSQL
   ↓
Audit log
   ↓
Store image changes if applicable
   ↓
Catalog reflects updated data
```

No source-code editing is required for normal catalog management.

---

# 136. Data Flow — Guest to Registered Customer

```text
Anonymous Auth User
       ↓
Browse/cart/chat
       ↓
Choose account
       ↓
Google OAuth or email/password
       ↓
Identity upgrade/linking
       ↓
Customer profile completion
       ↓
Existing relevant data preserved
```

This flow must be tested carefully before production.

---

# 137. Recommended Code Structure

A possible structure:

```text
src/
  app/
    (storefront)/
    admin/
    api/
  components/
  features/
    auth/
    catalog/
    cart/
    customers/
    chat/
    order-context/
    bargain/
    orders/
    payments/
    delivery/
    engagement/
    notifications/
    analytics/
    admin/
  lib/
    supabase/
    validation/
    security/
    database/
  server/
    services/
    repositories/
  types/
  tests/
```

Exact folder names may be adjusted to fit the final Next.js App Router implementation.

The important rule is domain separation, not folder aesthetics.

---

# 138. Repository Layer

A repository layer may be used where it improves testability and separation.

Example:

```text
ProductRepository
OrderRepository
PaymentRepository
ConversationRepository
```

Do not create repository abstractions that add no value.

Simple Supabase queries may remain directly inside a well-defined domain service when appropriate.

---

# 139. Business Logic Location

Business logic must not be scattered across:

- React components
- route handlers
- SQL snippets
- random utility functions

Preferred:

```text
Route Handler
    ↓
Domain Service
    ↓
Repository / Supabase
```

For example:

```text
POST /api/orders
       ↓
OrderService.finalizeOrder()
       ↓
PricingService
StockService
DeliveryChargeService
       ↓
PostgreSQL transaction
```

---

# 140. Architectural Decision Records

Important decisions should be documented as ADRs.

Initial ADRs:

```text
ADR-001 Modular monolith
ADR-002 Next.js as full-stack application
ADR-003 Supabase PostgreSQL/Auth/Storage/Realtime
ADR-004 Supabase Auth for customer identity
ADR-005 Anonymous Auth for guests
ADR-006 Manual bKash for V1
ADR-007 Manual CarryBee integration for V1
ADR-008 Conversation + Order Context separation
ADR-009 Payment records separate from order status
ADR-010 No AI chatbot
ADR-011 Rule-based search/recommendation V1
ADR-012 Free scheduled database backup
```

---

# 141. Architecture Acceptance Criteria

Architecture is considered complete only when:

- [ ] frontend/backend boundaries are defined
- [ ] domain modules are defined
- [ ] database entities are defined
- [ ] primary/foreign keys are defined
- [ ] historical snapshots are defined
- [ ] payment model supports multiple records
- [ ] delivery snapshot is defined
- [ ] conversation/order-context separation is defined
- [ ] RLS strategy is defined
- [ ] admin authorization is defined
- [ ] payment proof security is defined
- [ ] price/stock validation is server-side
- [ ] stock transaction behavior is defined
- [ ] manual bKash flow is defined
- [ ] manual CarryBee flow is defined
- [ ] error handling is defined
- [ ] rate limiting requirements are defined
- [ ] file upload security is defined
- [ ] backup strategy is defined
- [ ] testing boundaries are defined
- [ ] external API adapter boundaries are defined

---

# 142. AI Coding Agent Rules

Any AI coding agent working on Rushayat MUST follow these rules.

## Rule 1

Read:

```text
01-BUSINESS-UX-SPEC.md
02-ARCHITECTURE-DATABASE-SPEC.md
03-IMPLEMENTATION-OPS-SPEC.md
```

before making architectural changes.

## Rule 2

Do not invent business rules.

## Rule 3

Do not silently change the payment model.

## Rule 4

Do not introduce an AI chatbot.

## Rule 5

Do not introduce coupon codes unless the business specification is explicitly changed.

## Rule 6

Do not create custom customer session tokens when Supabase Auth is sufficient.

## Rule 7

Do not trust frontend prices, discounts, stock, delivery charges, roles, or payment status.

## Rule 8

Do not expose service-role credentials.

## Rule 9

Do not make payment screenshots public.

## Rule 10

Do not create duplicate order records from repeated requests.

## Rule 11

Do not silently change historical order data.

## Rule 12

Do not add microservices without an explicit architectural decision.

## Rule 13

Do not add paid services without verifying the business constraint.

## Rule 14

Do not implement a business policy for failed COD parcels until Rushayat chooses one.

## Rule 15

If a requirement conflicts with this specification, stop and identify the conflict before coding.

---

# 143. Definition of Technical Completeness

This architecture is technically complete when a developer can answer:

```text
Where does the data live?
Who owns the data?
Who can read it?
Who can modify it?
How is the request authenticated?
How is authorization enforced?
Where is business logic executed?
How is price calculated?
How is stock protected?
How is payment represented?
How is payment proof protected?
How is delivery represented?
How is chat represented?
How are historical values preserved?
How are errors handled?
How are secrets stored?
How are files validated?
How are backups restored?
How are external providers isolated?
How is the system tested?
```

If any of these remain undefined, the architecture requires further work.

---

# 144. Final Architecture Summary

Rushayat should be implemented as:

```text
                    RUSHAYAT
                       |
              Next.js + React
                       |
             Server / Domain Layer
                       |
       +---------------+----------------+
       |               |                |
    Supabase         PostgreSQL      Storage
      Auth              |               |
       |                |               |
       |        Business source       Files
       |            of truth
       |
    Sessions
       |
       +------------------------------+
                                      |
                               Supabase Realtime
                                      |
                                     Chat
```

Business integrations:

```text
Manual bKash
    ↓
Payment submission
    ↓
Admin verification
```

```text
Manual CarryBee
    ↓
Shipment/consignment
    ↓
Admin status updates
```

The system remains a modular monolith until real scale justifies additional infrastructure.

---

# 145. End of Architecture & Database Specification

This document must be used together with:

- `01-BUSINESS-UX-SPEC.md`
- `03-IMPLEMENTATION-OPS-SPEC.md`

No implementation should contradict the business rules defined in File 1 or the operational/testing/deployment rules defined in File 3.
