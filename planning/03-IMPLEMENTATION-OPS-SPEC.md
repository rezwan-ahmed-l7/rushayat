# Rushayat — Implementation & Operations Specification

**Document:** `03-IMPLEMENTATION-OPS-SPEC.md`  
**Version:** 1.1  
**Status:** Master Specification — UI/UX, Implementation, Testing, Deployment & Operations  
**Project:** Rushayat  
**Authority:** This document is authoritative for implementation sequencing, UI/UX execution, testing, deployment, operations, and AI-agent execution rules.  
**Depends On:** `01-BUSINESS-UX-SPEC.md`, `02-ARCHITECTURE-DATABASE-SPEC.md`
**Database Artifact:** `rushayat-database-schema.md` is derived from File 02 and must be reconciled whenever the technical schema changes.

---

## 1. Purpose

This document converts the Business/UX and Architecture/Database specifications into an executable implementation and operations plan.

It defines:

- implementation sequence
- repository structure
- UI/UX system
- routes and screen responsibilities
- interaction states
- responsive and accessibility requirements
- testing
- security verification
- CI/CD
- staging and production
- backup and restore
- monitoring and logging
- deployment and rollback
- SEO and analytics
- P0/P1/P2 scope
- launch readiness
- AI coding-agent rules
- acceptance criteria
- change management

Files 01 and 02 remain authoritative for business behavior and technical architecture respectively. This document must not silently override them.

---

# 2. Source-of-Truth Hierarchy

### 2.1 Business authority
`01-BUSINESS-UX-SPEC.md`

Controls:

- business model
- customer behavior
- product behavior
- chat and bargain behavior
- payment and delivery rules
- customer UX requirements

### 2.2 Technical authority
`02-ARCHITECTURE-DATABASE-SPEC.md`

Controls:

- system architecture
- database
- authentication
- authorization
- API boundaries
- RLS
- storage
- security architecture
- technical data flow

### 2.3 Execution authority
`03-IMPLEMENTATION-OPS-SPEC.md`

Controls:

- implementation order
- UI/UX execution
- testing
- deployment
- operations
- launch readiness
- AI-agent execution discipline

If a conflict appears, stop implementation and resolve it explicitly. Never guess.

### 2.4 Database artifact rule

`rushayat-database-schema.md` is the detailed table-level implementation artifact derived from File 02. It is not a fourth independent source of truth. If the artifact and File 02 differ, File 02 wins and the schema artifact must be corrected before SQL migrations are written.

Before migration work, verify that:

- payment retries preserve every attempt; rejected attempts are never overwritten
- order lifecycle starts at `PAYMENT_PENDING` after final customer confirmation
- one persistent V1 conversation is used, with one active order context at a time
- RLS is specified per table/relationship, not as a generic `customer_id = auth.uid()` shortcut
- admin session metadata is not treated as the Supabase Auth session/revocation mechanism
- zero-stock behavior distinguishes no-stock from the business choice of `UNAVAILABLE` versus `REQUESTABLE`
- money, quantity, stock, and payment-attempt constraints are database-enforced where possible


---

# 3. Core Engineering Principles

Rushayat is a real small-business system, not a visual prototype.

Priorities:

1. correctness
2. security
3. reliability
4. usability
5. maintainability
6. low operating cost
7. performance
8. visual quality

Avoid:

- unnecessary microservices
- unnecessary AI
- premature scaling
- unnecessary third-party services
- excessive dependencies
- architectural complexity without a measured need

Use a modular monolith.

The objective is not maximum technology. The objective is a trustworthy, usable, maintainable business system.

---

# 4. Non-Negotiable Rules

The implementation MUST:

1. Never trust client-provided price.
2. Never trust client-provided discount.
3. Never trust client-provided delivery charge.
4. Never trust client-provided stock status.
5. Never trust client-provided order status.
6. Never trust client-provided payment status.
7. Never trust client-provided admin role.
8. Never expose Supabase service-role credentials to the browser.
9. Never store bKash PIN, OTP, or password.
10. Never expose payment-proof files publicly.
11. Never create public admin signup.
12. Never bypass RLS for convenience.
13. Never silently mutate historical order/payment snapshots.
14. Never edit or delete chat messages after creation.
15. Never create stock reservations unless explicitly approved later.
16. Never build an AI bargain/payment decision-maker.
17. Never build an ML recommendation engine in V1.
18. Never add coupon/promo-code functionality in V1.
19. Never add a return/refund system unless the business specification changes.
20. Never make exact stock visible to customers.
21. Never allow two active purchase contexts for one customer.
22. Never silently change a cart price.
23. Never allow customer self-editing of delivery address after payment.
24. Never commit secrets to Git.
25. Never log unnecessary sensitive personal/payment data.
26. Never deploy with known P0 security defects.
27. Never claim an external API integration exists when V1 is manual.
28. Never add a paid dependency without explicit approval.

---

# 5. Implementation Strategy

Build incrementally using vertical slices.

Recommended sequence:

```text
Repository Foundation
        ↓
Environment + Supabase
        ↓
Database + RLS + Storage
        ↓
Authentication
        ↓
Catalog
        ↓
Cart
        ↓
Conversation + Realtime Chat
        ↓
Bargain
        ↓
Checkout + Order
        ↓
Payment
        ↓
Shipment
        ↓
Admin
        ↓
Notifications + Analytics
        ↓
Testing
        ↓
Deployment
        ↓
Production Verification
```

Do not build the entire frontend first and connect the backend later.

Each major slice should have working data flow before the next domain is expanded.

---

# 6. Phase 0 — Repository Foundation

Use:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Git
- GitHub
- linting
- formatting
- test framework
- environment-variable strategy

Do not add libraries without a concrete reason.

Initial repository should contain:

```text
README.md
.gitignore
.env.example
package.json
tsconfig.json
next.config.*
src/
```

`.env.example` must contain names/placeholders only. Never put real secrets in it.

---

# 7. Recommended Repository Structure

Use domain-oriented organization:

```text
src/
├── app/
│   ├── (storefront)/
│   │   ├── page.tsx
│   │   ├── shop/
│   │   ├── product/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── order-success/
│   │   ├── chat/
│   │   └── account/
│   ├── admin/
│   │   ├── page.tsx
│   │   ├── products/
│   │   ├── categories/
│   │   ├── orders/
│   │   ├── customers/
│   │   ├── conversations/
│   │   ├── payments/
│   │   ├── shipments/
│   │   ├── bargains/
│   │   ├── analytics/
│   │   ├── notifications/
│   │   └── settings/
│   ├── api/
│   └── auth/
├── components/
├── domains/
├── lib/
├── hooks/
├── types/
└── tests/
```

Exact file names may evolve. Domain boundaries must remain understandable.

---

# 8. Environment Configuration

Use environment variables for:

- Supabase URL
- Supabase public/anonymous key
- Supabase service-role key (server only)
- production/staging site URL
- configurable Rushayat payment information
- server-only integration secrets when future integrations exist

Rules:

```text
Public browser configuration → NEXT_PUBLIC_*
Server secrets → never NEXT_PUBLIC_*
```

Never expose service-role keys or private payment credentials.

Staging and production environments must use separate secrets.

---

# 9. Database Implementation

Before business-heavy UI:

1. create migrations
2. create tables
3. create foreign keys
4. create constraints
5. create indexes
6. create RLS policies
7. create storage policies
8. create development seed data
9. test permissions

Every schema change must be represented by a version-controlled migration.

---

# 10. UI/UX Design System

Locked visual direction:

- warm
- premium
- classy
- modern
- clean
- editorial
- calm
- human

Avoid:

- black/gold cliché luxury
- neon
- excessive gradients
- excessive glassmorphism
- heavy animation
- cluttered dashboards

Starting tokens:

```text
Warm Cream:       #F7F3ED
Deep Brown:       #2A2521
Taupe:            #9B8C7C
Muted Champagne:  #B89B72
```

Typography:

```text
Display: Cormorant Garamond or comparable editorial serif
Body/UI: Inter / DM Sans or comparable sans-serif
```

Motion must be purposeful and support `prefers-reduced-motion`.

Target:

```text
Design variance: 7/10
Motion: 6/10
Visual density: 3/10
```

---

# 11. Accessibility and Responsive Design

Minimum requirements:

- semantic HTML
- keyboard-accessible controls
- visible focus state
- accessible labels/errors
- accessible dialogs
- adequate contrast
- meaningful alt text
- status communication not based only on color
- suitable mobile touch targets
- reduced-motion support

Target WCAG AA-level usability.

Test:

```text
small phone
standard phone
tablet
laptop
desktop
```

The chat experience receives special attention on mobile.

---

# 12. Global UI States

Every data-dependent screen must handle:

```text
Loading
Success
Empty
Error
Retry
Unauthorized
Forbidden
Not Found
Offline / Reconnecting where relevant
```

Use skeletons for content loading where appropriate.

Never expose stack traces, SQL errors, secrets, or internal implementation details.

---

# 13. Customer Routes

Core routes:

```text
/
/shop
/product/[slug]
/cart
/checkout
/order-success
/chat/[conversationId]
/account
/account/orders
/account/wishlist
/account/addresses
```

Authentication may include:

```text
/auth/login
/auth/signup
/auth/forgot-password
/auth/callback
```

---

# 14. Admin Routes

Core routes:

```text
/admin
/admin/products
/admin/categories
/admin/orders
/admin/customers
/admin/conversations
/admin/payments
/admin/shipments
/admin/bargains
/admin/notifications
/admin/analytics
/admin/settings
/admin/settings/security
```

Hiding admin navigation is not security. Every admin route/action must enforce server-side authorization.

---

# 15. Customer UX — Core Flow

The intended commerce journey is:

```text
Product
 ↓
Cart
 ↓
Continue to Chat
 ↓
Order Context
 ↓
Human Conversation
 ↓
Availability Confirmation
 ↓
Bargain if enabled
 ↓
Final Confirmation
 ↓
Payment
 ↓
Order Processing
```

The interface must make this flow obvious.

---

# 16. Conditional Bargain Messaging

If bargain is enabled:

> We chat before you pay — bargain if you like!

If bargain is disabled:

> We chat before you pay — ask us anything!

Never mention bargain when bargaining is disabled.

The UI must read this from current configuration.

---

# 17. Product, Cart and Search UX

Product pages support:

- images
- variations
- effective price
- description
- availability
- Love count
- wishlist
- quantity
- Add to Cart
- request option where requestable
- related products

Customers never see exact stock.

Cart is not a price lock:

```text
Cart
 ↓
Server revalidation
 ↓
Current price
 ↓
Current availability
 ↓
Final calculation
```

If price changes, explicitly notify the customer.

V1 search uses PostgreSQL search/relevance. Do not add LLM/vector/ML search.

Wishlist remains private. Love remains public social proof.

---

# 18. Chat and Order Context UX

Model:

```text
One active conversation
        ↓
Multiple historical order contexts
```

Only one order context can be active at a time.

Chat supports:

- text
- approved attachments
- timestamps
- unread state
- system messages
- reconnect state
- loading history
- sending/failure/retry
- order-context indicator
- structured bargain cards

Primary transport:

```text
Supabase Realtime
```

Fallback:

```text
refresh/polling
```

Database remains authoritative.

---

# 19. Bargain UX

Bargain is structured negotiation.

Example:

```text
Subtotal: ৳1300
Customer: Can you do ৳1100?
Admin: How about ৳1200?
Customer: Okay.
```

Store offers separately from messages.

Delivery charge is never discounted.

Final confirmation must show:

- products
- quantities
- subtotal
- discount
- delivery charge
- final amount
- address
- payment arrangement
- no-return acknowledgement

Required acknowledgement:

> I understand that this order is non-returnable.

Store acknowledgement evidence.

---

# 20. Address UX

Before payment:

```text
Use saved/default address
OR
Deliver to another address
```

Required:

- recipient name
- phone
- division
- district/city
- area/thana
- full address

Optional:

- landmark
- map coordinates

Customer may use current location, map search, pin, or manual address.

After payment, customer cannot directly edit the order delivery address.

---

# 21. Payment UX

Inside Dhaka:

```text
Full bKash
OR
Full COD
```

Outside Dhaka:

```text
Full bKash
OR
Delivery charge by bKash + remaining product amount COD
```

Manual bKash submission requires:

- merchant number
- amount
- instructions
- sender bKash number
- transaction ID
- paid amount
- mandatory payment screenshot

Never request bKash PIN, OTP, or password.

One order may contain multiple payment records.

---

# 22. Shipment UX

V1 uses manual CarryBee operations.

Admin enters:

- courier
- consignment/tracking ID
- delivery area
- delivery charge
- shipment status
- timestamps
- failure notes

Do not claim live courier tracking without a real integration.

---

# 23. Admin UX

Admin dashboard prioritizes operations:

```text
Today's Sales
This Month
Total Orders
Pending Payments
Processing
Out for Delivery
Delivered
Pending Bargains
Product Requests
Unread Messages
```

Admin product management:

- add/edit/archive
- categories
- prices
- offer prices
- availability
- stock
- low-stock threshold
- variations
- images
- requestable state
- display Love count

Admin order/payment/shipment/conversation workflows must be server-authorized and audited.

Security screen supports:

- active sessions
- current device
- last active
- revoke
- logout other sessions
- 2FA status
- recovery-code workflow

---

# 24. Notifications and Analytics

Admin notifications:

- new order
- payment submitted
- payment rejected/resubmitted
- rejected payment attempt remains visible as historical evidence and resubmission creates a new attempt
- bargain
- product request
- customer message
- low stock

Customer notifications:

- bargain accepted/countered
- payment verified/rejected
- processing
- shipped
- out for delivery
- delivered

Useful analytics events:

```text
product_view
search
wishlist_add
wishlist_remove
love
add_to_cart
remove_from_cart
continue_to_chat
order_context_created
bargain_started
bargain_accepted
payment_submitted
payment_verified
payment_rejected
order_confirmed
order_shipped
order_delivered
```

Do not collect data without a defined purpose.

---

# 25. Testing Strategy

Testing is mandatory.

Required layers:

```text
Unit
Integration
End-to-End
Security
Manual Exploratory
```

Unit tests cover:

- effective price
- bargain discount
- maximum discount
- final amount
- delivery charge
- partial payment allocation
- order/payment state transitions
- stock calculations
- search scoring
- validation

Integration tests cover:

- catalog
- cart
- price revalidation
- order creation
- address snapshot
- payment attempts
- payment rejection/resubmission
- authorization/RLS

---

# 26. Critical E2E Journeys

### Guest purchase

```text
Home
→ Product
→ Cart
→ Chat
→ Address
→ Final Confirmation
→ Payment
→ Order Success
```

### Bargain

```text
Cart
→ Chat
→ Offer
→ Counter
→ Accept
→ Final Confirmation
```

### Payment rejection

```text
Payment
→ Admin Reject
→ Customer Sees Reason
→ Resubmit
→ Admin Verify
```

### Outside-Dhaka partial payment

```text
Delivery Charge bKash
→ Verify
→ Remaining Product Amount COD
→ Shipment
```

### Admin product workflow

```text
Admin Login
→ 2FA
→ Add Product
→ Upload Image
→ Publish
→ Customer Sees Product
```

---

# 27. Security Testing

Attempt:

- unauthorized admin access
- horizontal customer access
- ID enumeration
- SQL injection
- XSS
- malicious/oversized uploads
- payment amount manipulation
- discount manipulation
- delivery-charge manipulation
- stock manipulation
- order-status manipulation
- duplicate/replayed payment submission
- duplicate order creation
- rate-limit abuse
- expired sessions
- direct payment-proof access

Expected behavior is denial or safe handling.

Concurrency tests must cover:

- last-stock race
- payment replay
- stale bargain actions

---

# 28. Definition of Done

A feature is complete only when:

- business rule is implemented
- server validation exists
- authorization exists
- database constraints are appropriate
- loading/empty/error states exist
- mobile layout works
- accessibility is acceptable
- critical tests exist
- logs are safe
- no secrets are committed
- no dead code remains
- documentation remains accurate

---

# 29. Scope

## P0 — Initial launch

Customer:

- homepage
- shop
- product details
- variations
- cart
- guest flow
- optional account
- addresses
- chat
- realtime/fallback
- order context
- bargain
- final confirmation
- no-return acknowledgement
- manual bKash
- payment proof
- COD
- outside-Dhaka partial payment
- order status
- wishlist
- Love
- responsive UI

Admin:

- login
- 2FA
- sessions
- products
- categories
- variations
- stock
- orders
- conversations
- bargains
- payments
- verification
- shipments
- customers
- notifications
- security
- essential analytics

Security:

- RLS
- authorization
- validation
- upload security
- secrets management
- rate limiting
- audit logs
- secure headers
- private payment proofs

## P1

- richer search/filter UX
- richer analytics
- SEO refinement
- sitemap/robots/OG
- static FAQ
- richer related products
- Notify Me if justified
- browser notifications if justified
- improved operations tooling

## P2

- public written reviews
- advanced personalization
- advanced analytics
- advanced caching/CDN
- richer maps
- additional staff roles
- automated external integrations
- ML recommendations
- semantic search

---

# 30. Explicitly Rejected for V1

Do NOT implement:

- full AI chatbot
- AI bargain negotiator
- ML recommendation engine
- coupon/promo-code system
- stock reservation
- paid bKash gateway dependency
- CarryBee API dependency
- public star ratings
- public written reviews
- custom customer session-token system
- microservices
- Kubernetes
- unnecessary queues
- unnecessary paid analytics
- return/refund system
- customer cancellation after payment

---

# 31. SEO and Performance

SEO:

- page titles
- descriptions
- canonical URLs where needed
- Open Graph
- product metadata
- sitemap
- robots
- clean slugs
- meaningful alt text

Private customer/order pages must not be indexable.

Performance:

- optimized product images
- responsive image sizing
- lazy loading
- server rendering where useful
- avoid unnecessary client components
- pagination/incremental loading
- database indexes
- avoid N+1 queries
- avoid excessive realtime subscriptions

Do not introduce complex caching before evidence requires it.

---

# 32. Logging and Audit

Structured logs may contain:

```text
timestamp
level
request_id
route
user_id where appropriate
admin_id where appropriate
event
duration
result
error_code
```

Never log passwords, OTPs, bKash PINs, service-role keys, access tokens, full payment screenshots, or unnecessary personal data.

Audit sensitive admin actions:

- security events
- product/price/stock changes
- bargain configuration
- order status
- payment verification/rejection
- shipment updates
- customer-data administrative access
- role changes
- session revocation

---

# 33. Monitoring

Monitor:

- deployment failures
- application errors
- database errors
- authentication failures
- payment workflow errors
- upload failures
- realtime failures
- rate-limit anomalies
- backup failures

Use the simplest reliable tooling consistent with the zero-cost constraint.

---

# 34. Backup and Restore

The selected initial strategy is the **best free scheduled backup approach**.

Target:

```text
Scheduled PostgreSQL backup
        ↓
Compressed/encrypted artifact
        ↓
Separate storage location
```

The exact tool/provider and current free-tier limits must be verified before implementation.

A backup is not verified until a restore test succeeds.

Before launch:

1. create backup
2. verify artifact
3. restore into isolated environment
4. verify schema
5. verify representative records
6. verify relationships
7. document restore procedure

---

# 35. CI/CD and Git

CI minimum:

```text
Install
 ↓
Lint
 ↓
Type Check
 ↓
Unit Tests
 ↓
Build
```

Use:

```text
main
feature/*
fix/*
```

Keep commits focused and descriptive.

Never commit:

- `.env`
- secrets
- payment screenshots
- production exports
- customer-data dumps

Staging should use separate database/storage/auth/secrets from production.

---

# 36. Deployment and Rollback

Production:

```text
CI
 ↓
Build
 ↓
Deploy
 ↓
Smoke Tests
 ↓
Verify DB
 ↓
Verify Auth
 ↓
Verify Catalog
 ↓
Verify Chat
 ↓
Verify Payment Submission
 ↓
Verify Admin
 ↓
Monitor
```

Rollback application to a previous known-good deployment.

For database changes:

- prefer additive migrations
- back up before risky changes
- document data migrations
- never assume app rollback reverses database changes

Production requires HTTPS and verified DNS/certificate behavior.

---

# 37. Cost Control

Initial system should prioritize legitimate free/open-source tools and suitable free tiers.

Avoid unnecessary:

- paid APIs
- SMS
- paid OTP
- payment gateway dependency
- courier API dependency
- AI APIs
- third-party databases
- unnecessary SaaS

Manual operations are acceptable at the current scale when documented and reliable.

Never assume a free tier is permanently free or commercially unrestricted.

---

# 38. Future Integration Adapters

Future bKash and CarryBee APIs should be isolated:

```text
Payment Domain
     |
     +-- ManualPaymentAdapter
     |
     +-- FutureBkashAdapter
```

```text
Shipment Domain
     |
     +-- ManualCarryBeeAdapter
     |
     +-- FutureCarryBeeAdapter
```

Do not rewrite the core order/payment model when an integration is added.

---

# 39. Failure Handling and Idempotency

Assume:

- database failure
- storage failure
- realtime failure
- network disconnect
- upload failure
- session expiry
- timeout
- duplicate submission
- deployment failure

Required:

- fail safely
- preserve committed state
- prevent duplicate financial operations
- show retry where appropriate
- never invent success
- never silently lose user input

Idempotency/duplicate detection is required for:

- final order creation
- payment submission
- payment verification
- stock deduction
- critical notifications

---

# 40. Transaction Boundaries

Final order creation should follow:

```text
Validate context
 ↓
Validate ownership
 ↓
Validate products
 ↓
Validate prices
 ↓
Validate availability
 ↓
Calculate totals
 ↓
Snapshot order items
 ↓
Snapshot delivery address
 ↓
Create order
 ↓
Update order context
 ↓
Deduct stock where applicable
 ↓
Commit
```

If a critical step fails, roll back.

Business-critical rules must live in domain/business services, not be duplicated across UI components.

---

# 41. API Contract Discipline

Every sensitive API/action defines:

```text
Input
Authentication requirement
Authorization requirement
Validation
Business rules
Database operation
Success response
Expected errors
```

Example:

```text
POST /api/orders/finalize

Auth:
customer

Input:
order_context_id
address_id
no_return_acknowledged

Server:
verify ownership
verify active context
verify address ownership
revalidate products
revalidate price
revalidate availability
calculate delivery
calculate discount
create immutable order
```

Expected error categories:

```text
401
403
404
409
422
500
```

Exact endpoint names may evolve, but the contract discipline must remain.

---

# 42. AI Coding-Agent Rules

Any AI coding agent MUST:

1. Read Files 01, 02, and 03 before major implementation.
2. Identify the relevant domain before changing code.
3. Never invent business rules.
4. Never silently resolve specification conflicts.
5. Ask when a genuinely missing business decision blocks safe implementation.
6. Reuse existing architecture.
7. Prefer simple solutions.
8. Justify new dependencies.
9. Never expose secrets.
10. Never bypass RLS for convenience.
11. Never use service-role credentials in client code.
12. Never trust client financial values.
13. Never mutate historical records silently.
14. Add tests for critical business logic.
15. Run relevant tests after changes.
16. Run lint/typecheck/build before declaring milestones complete.
17. Keep commits focused.
18. Update documentation when architecture changes.
19. Do not remove functionality without checking dependencies.
20. Do not replace human chat with AI.
21. Do not introduce ML recommendations.
22. Do not introduce coupons.
23. Do not introduce stock reservations.
24. Do not add paid services without approval.
25. Explain architectural consequences of changes.

---

# 43. AI-Agent Stop Conditions

Stop and request clarification when:

- business requirements conflict
- payment rules are ambiguous
- delivery-charge rules are ambiguous
- failed/returned COD policy is required but undecided
- destructive database migration is required without approval
- external paid API is required
- legal/compliance uncertainty materially changes behavior
- authentication conflicts with architecture
- requested feature contradicts a locked non-goal

Never guess.

---

# 44. Change Management

When a requirement changes:

1. identify affected business rules
2. identify affected architecture
3. identify affected database
4. identify affected APIs
5. identify affected UI
6. identify affected tests
7. update the appropriate master file
8. update implementation
9. run regression tests

Do not patch only the visible UI.

---

# 45. Launch Readiness

## Business

- [ ] catalog ready
- [ ] real product photos supplied
- [ ] prices confirmed
- [ ] delivery-charge rules confirmed
- [ ] bKash merchant information confirmed
- [ ] COD handling confirmed
- [ ] failed/returned COD policy decided
- [ ] no-return wording reviewed
- [ ] customer support workflow tested

## Database

- [ ] migrations complete
- [ ] indexes verified
- [ ] RLS verified
- [ ] test data separated
- [ ] backup completed
- [ ] restore tested

## Customer

- [ ] homepage
- [ ] shop
- [ ] product
- [ ] cart
- [ ] chat
- [ ] bargain
- [ ] address
- [ ] final confirmation
- [ ] payment
- [ ] order status
- [ ] wishlist
- [ ] Love

## Admin

- [ ] login
- [ ] 2FA
- [ ] sessions
- [ ] products
- [ ] orders
- [ ] payments
- [ ] shipments
- [ ] conversations
- [ ] bargains
- [ ] analytics
- [ ] notifications

## Security

- [ ] no secrets committed
- [ ] RLS tested
- [ ] admin authorization tested
- [ ] payment proof private
- [ ] upload validation tested
- [ ] rate limits tested
- [ ] XSS tests
- [ ] injection tests
- [ ] authorization tests
- [ ] secure headers
- [ ] logs reviewed

## Testing

- [ ] unit tests
- [ ] integration tests
- [ ] critical e2e tests
- [ ] mobile manual test
- [ ] desktop manual test
- [ ] slow-network test
- [ ] failure-path test
- [ ] P0 bugs = 0

## Deployment

- [ ] production environment variables
- [ ] HTTPS
- [ ] domain
- [ ] database connectivity
- [ ] storage
- [ ] auth
- [ ] smoke tests
- [ ] monitoring
- [ ] rollback plan

---

# 46. Post-Launch Operations

Monitor:

```text
Acquisition
 ↓
Activation
 ↓
Product Interaction
 ↓
Chat
 ↓
Order
 ↓
Delivery
 ↓
Revenue
 ↓
Repeat Purchase
 ↓
Referral
```

Review regularly:

- sales
- orders
- conversion funnel
- abandoned carts
- bargain acceptance
- payment rejection
- delivery failures
- popular products
- product requests
- customer complaints
- application errors
- security events

---

# 47. Bug Priority

### P0
Business-blocking or serious security/financial risk.

Examples:

- payment manipulation
- unauthorized admin access
- customer-data exposure
- duplicate paid orders
- stock corruption
- broken checkout
- payment-proof exposure

P0 must be fixed before release.

### P1
Major feature broken but workaround exists.

### P2
Minor defect, polish, or low-impact improvement.

---

# 48. Technical Debt

Technical debt may be accepted only when:

- documented
- bounded
- not security-critical
- not financial-integrity critical
- justified by current scope

Do not intentionally defer:

- authentication
- authorization
- payment integrity
- order totals
- stock integrity
- sensitive-data protection

---

# 49. Production-Ready Definition

Rushayat is production-ready only when:

1. P0 functionality is complete.
2. Critical customer journeys work.
3. Critical admin journeys work.
4. Payment logic is verified.
5. Delivery logic is verified.
6. RLS and authorization are verified.
7. Payment proofs are private.
8. Critical tests pass.
9. P0 bugs are zero.
10. Backup exists.
11. Restore has been tested.
12. HTTPS works.
13. Production secrets are secure.
14. Monitoring/logging exists.
15. Rollback is documented.
16. Business owner has tested the operational workflow.

---

# 50. Final AI-Agent Execution Checklist

Before declaring a milestone complete:

```text
[ ] Which Business Spec rules does this implement?
[ ] Which Architecture rules does this implement?
[ ] Which database tables are affected?
[ ] Which APIs/actions are affected?
[ ] Which authorization checks exist?
[ ] Which validation exists?
[ ] What can fail?
[ ] What happens on retry?
[ ] What happens on duplicate submission?
[ ] What happens on stale data?
[ ] What loading/empty/error states exist?
[ ] What tests were added?
[ ] What tests were run?
[ ] Did lint pass?
[ ] Did typecheck pass?
[ ] Did build pass?
[ ] Are secrets protected?
[ ] Are logs safe?
[ ] Does mobile work?
[ ] Does this change require updating the master specs?
```

---

# 51. Final Project Rule

Rushayat should remain:

```text
Simple enough for a small business.
Secure enough for real customer data.
Reliable enough for real money.
Beautiful enough to represent the brand.
Structured enough to grow.
```

Do not turn a small social-commerce business into an unnecessarily complex enterprise system.

---

# 52. End of Implementation & Operations Specification

This document, together with:

- `01-BUSINESS-UX-SPEC.md`
- `02-ARCHITECTURE-DATABASE-SPEC.md`

forms the Rushayat Master Specification Set.
