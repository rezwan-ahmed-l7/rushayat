# Rushayat — Business & UX Specification

**Document:** `01-BUSINESS-UX-SPEC.md`  
**Version:** 1.1  
**Status:** Master Specification — Business & UX  
**Project:** Rushayat  
**Language:** English  
**Purpose:** Authoritative business and user-experience specification for human developers and AI coding agents.

---

## 1. Document Purpose

This document defines the business model, customer experience, administrative experience, product behavior, commerce rules, communication flows, payment and delivery behavior, engagement features, and user-facing requirements of the Rushayat platform.

This document is one of three connected Master Specification files:

1. `01-BUSINESS-UX-SPEC.md`
2. `02-ARCHITECTURE-DATABASE-SPEC.md`
3. `03-IMPLEMENTATION-OPS-SPEC.md`

Together, the three documents define the Rushayat project. This file is authoritative for business behavior and UX.

### 1.1 Source-of-Truth Rules

- Explicitly locked business decisions in this specification MUST be followed.
- Rejected features MUST NOT be reintroduced unless explicitly approved later.
- An implementation MUST NOT invent business rules where this specification is silent.
- Security and technical constraints in the architecture/security specification MUST NOT be weakened to simplify UX.
- If a new requirement conflicts with this specification, the requirement must be reviewed and the specification updated before implementation.
- Historical order, payment, and delivery data MUST remain historically accurate after later catalog or profile changes.

---

# 2. Product Identity

## 2.1 Product Name

**Rushayat**

Rushayat is a small student-run social-commerce business selling fashion accessories, jewelry, beauty/cosmetic-related products, bags, hand fans, and handmade/decorative items.

## 2.2 Current Business Model

Rushayat currently operates primarily through Facebook and Instagram.

The existing sales pattern is:

```text
Facebook / Instagram
        ↓
Customer discovers a product
        ↓
Customer asks about the product/price
        ↓
Rushayat communicates with the customer
        ↓
Availability, price, bargain, delivery, and payment are confirmed
        ↓
Customer pays by bKash or uses COD according to the applicable rules
        ↓
Rushayat processes the order
        ↓
CarryBee delivery
        ↓
Customer receives the order
```

The website converts this social-commerce workflow into a structured digital storefront while preserving human conversation as a core business value.

---

# 3. Product Vision

The website combines:

- Product discovery
- Product details
- Cart
- Human customer conversation
- Optional bargaining
- Order confirmation
- Manual bKash payment verification
- COD
- Delivery management
- Customer accounts
- Wishlist
- Public Love reactions
- Admin operations
- Business analytics

The platform is **not** intended to become a fully automated marketplace.

Human communication remains a core part of Rushayat's business model.

---

# 4. Goals

## 4.1 Customer Goals

Customers should be able to:

- Discover products.
- Search and filter products.
- View detailed product information.
- Select product variations when applicable.
- Add products to a cart.
- Start a purchase conversation.
- Ask questions.
- Request unavailable products.
- Negotiate when bargaining is enabled.
- Select a delivery address.
- Choose an available payment arrangement.
- Submit manual bKash payment information.
- Upload mandatory payment proof.
- Receive payment verification/rejection feedback.
- Follow order progress.
- View relevant order history when authenticated.
- Save products privately to a wishlist.
- React to products with a public Love reaction.

## 4.2 Business Goals

Rushayat administrators should be able to:

- Manage products and variations.
- Manage categories.
- Manage prices and offers.
- Manage availability and stock.
- Communicate with multiple customers.
- Manage bargains.
- Manage product requests.
- Verify payments.
- Reject invalid payments with a reason.
- Manage orders.
- Manage shipments.
- Manage CarryBee tracking information.
- View customers.
- View sales and business analytics.
- Receive operational notifications.
- Manage administrative security.

---

# 5. Non-Goals

The following are explicitly outside the current V1 business scope:

- Full AI customer chatbot.
- Automated AI bargain negotiation.
- Paid bKash payment gateway/API dependency.
- Paid CarryBee API dependency.
- Coupon/promo-code system.
- Customer-visible exact stock counts.
- Stock reservation during cart/chat/bargaining.
- Public star ratings.
- Public written product reviews.
- Complex marketplace/vendor system.
- Microservice architecture.
- Mandatory customer account creation.
- SMS OTP authentication.
- Customer-provided bKash PIN, password, or OTP.
- Automated inventory reservation system.
- Fully automated courier integration.
- AI/ML recommendation engine.

Future functionality may be added only through an explicit product decision.

---

# 6. Users and Roles

## 6.1 Guest Customer

A guest customer can:

- Browse products.
- Search products.
- View product details.
- Add products to cart.
- Start a conversation.
- Participate in an order flow.
- Provide required customer and delivery information.
- Complete payment according to available methods.
- Follow the relevant purchase flow through the guest identity/session.

Guest access is intentionally supported to reduce friction.

## 6.2 Registered Customer

A registered customer has an account and can access:

- Profile information.
- Saved addresses.
- Wishlist.
- Order history.
- Relevant conversations.
- Other account-level features.

A registered customer is not required to create a password when using Google OAuth. Email/password fallback is also supported.

## 6.3 Rushayat Administrator

Rushayat administrators can:

- Manage the catalog.
- Manage orders.
- Manage payments.
- Manage conversations.
- Manage bargains.
- Manage product requests.
- Manage customers.
- Manage shipments.
- View analytics.
- Manage notifications.
- Manage administrative security.

Rushda and Night are administrators with equivalent current administrative authority.

Future staff roles may be introduced later.

---

# 7. Customer Authentication and Identity

## 7.1 Authentication Model

Customer identity is handled through Supabase Auth.

Supported mechanisms:

- Anonymous authentication for guests.
- Google OAuth.
- Email/password fallback.

SMS OTP is not part of the current system.

## 7.2 Guest Identity

A guest customer receives a Supabase anonymous identity.

Guest access is primarily single-device/session based.

Cross-device access requires account authentication.

## 7.3 Guest-to-Account Conversion

When a guest converts to a registered account:

- The existing Supabase identity MUST be preserved where the authentication architecture permits.
- Existing cart, conversation, order-context, wishlist, and relevant customer data MUST remain associated with the same customer identity.
- The system MUST NOT intentionally create a duplicate customer identity for the same conversion.

## 7.4 Registered Customer Information

When a customer creates an account, the following are required:

- Full name
- Phone number
- Gmail/email
- Basic location/address information

Email is used for account/recovery/contact purposes. It is not a substitute for phone contact.

---

# 8. Customer Profile and Address Model

Customer profile information and delivery addresses are separate concepts.

A customer may have multiple saved addresses.

## 8.1 Delivery Address Required Information

Required:

1. Recipient/full name
2. Phone number
3. Division
4. District/city
5. Area/thana
6. Full address

Optional:

7. Landmark/delivery note
8. Map location

The system must not require:

- NID
- Postal code unless later required by the courier
- Country selection for the Bangladesh-only initial business
- Ward number unless actually required
- Mandatory address type
- Mandatory delivery instructions
- Manual GPS entry

## 8.2 Location Assistance

The customer may optionally use:

- Current location
- Map search
- Pin drop

If coordinates are collected, they must remain private and must not be publicly exposed.

## 8.3 Default and Alternate Address

Before payment/final confirmation, the customer can choose:

- A saved/default address
- Another delivery address

The selected address becomes the order's delivery address snapshot.

## 8.4 Address After Payment

After payment, the customer MUST NOT directly edit the order's delivery address.

If a change is required after payment, the customer must communicate with Rushayat and the administrator handles the change.

---

# 9. Product Catalog

## 9.1 Current Product Categories

The current catalog may include:

- Jewelry
  - Lockets
  - Rings
  - Earrings
  - Bracelets
  - Watches
  - Bangles/Churi
  - Necklaces/Pendants
  - Jewelry sets
  - Anklets/Payel-type items
- Makeup
- Face packs
- Skincare/cosmetics
- Hand fans
- Bags
- Handbags/purses
- Accessories
- Handmade/thread/beaded/decorative items

Categories must remain extensible. This list is not permanently exhaustive.

---

# 10. Product Variations

A product may or may not have variations.

Examples may include:

- Color
- Size
- Style
- Material
- Variant-specific design

The exact variation attributes depend on the real product catalog.

## 10.1 Variation Behavior

When a product has variations:

- Active variations should be visible on the product page.
- A variation may have its own image.
- A variation may have its own price.
- A variation may have its own stock quantity.
- A variation may have its own availability.
- A variation may have editable details.

When a variation is initially created, relevant product-level information may be copied into it, after which the administrator can edit the variation independently.

## 10.2 Product Without Variations

If a product has no variations:

- The product itself is the purchasable catalog item.
- The product price is authoritative.
- Product-level availability is authoritative.

---

# 11. Product Pricing

Product pricing is mutable.

Historical order pricing is immutable.

## 11.1 Current Price Model

A product may have:

- Regular/base price
- Optional sale/offer price

For products with variations, variations may have their own effective price.

The server determines the authoritative effective price.

## 11.2 Cart Price

The cart may display a price snapshot for usability.

However, the cart price MUST NOT be treated as authoritative.

Before final confirmation/order creation, the server MUST revalidate:

- Product existence
- Variation existence
- Current price
- Availability
- Applicable quantity rules

If the price changed:

- The customer must be explicitly informed.
- The system MUST NOT silently change the displayed payable amount.

## 11.3 Final Price

The final agreed price becomes locked when the order is finalized.

Historical order items must retain:

- Product name snapshot
- Variation name snapshot
- Unit price
- Quantity
- Line total

---

# 12. Product Availability and Stock

Customers must not see exact inventory quantities.

The system may use availability states such as:

- AVAILABLE
- UNAVAILABLE
- REQUESTABLE

## 12.1 Stock Visibility

The customer must not see:

- Exact stock quantity
- "Only 2 left"
- Internal inventory warnings

Low-stock information is an administrator-facing concern.

## 12.2 Unavailable Products

A product may remain visible even when current stock is zero.

A customer may request an unavailable/requestable product.

Rushayat decides whether it can:

- Source the product
- Accept the requested quantity
- Offer a different price
- Reject the request

Requestable does not guarantee fulfillment.

## 12.3 No Stock Reservation

The system MUST NOT reserve stock when:

- A product is added to cart.
- A customer enters chat.
- A bargain is proposed.
- A bargain is accepted.

Availability must be checked again before final confirmation/processing.

Actual stock decrement must occur safely within the appropriate backend/database transaction.

---

# 13. Product Discovery

The customer experience should support:

- Categories
- Product search
- Filters
- Sorting
- Product details
- Related products
- Popular products
- Recently viewed products where applicable

## 13.1 Search

Search is primarily relevance-based and does not require AI/ML.

Search may use:

- Product name
- Category
- Description
- Variation information

PostgreSQL full-text search/relevance ranking is the intended approach.

## 13.2 Filters and Sorting

Initial filtering/sorting may include:

- Category
- Price range
- Newest
- Popular

## 13.3 Product Views

Product views should be tracked to support:

- Analytics
- Related-product logic
- Future personalization

Tracking does not imply that an AI recommendation model is required.

---

# 14. Recommendations and Personalization

Rushayat will not build an AI/ML recommendation engine for V1.

The system may use deterministic/rule-based ranking.

## 14.1 Individual Signals

Where appropriate, a customer's own:

- Recent searches
- Recent views
- Wishlist items
- Love reactions
- Purchases

may influence that customer's related/recommended product ordering.

## 14.2 Global Signals

Aggregated signals such as:

- Views
- Love reactions
- Purchases
- Requests

may influence globally popular products.

A customer's private search history MUST NOT be exposed to another customer.

Customer A's behavior may contribute only to aggregate/global signals when appropriate.

---

# 15. Product Love Reactions

Love is a public social-proof signal.

It is separate from reviews and ratings.

## 15.1 Customer Experience

Customers can react to a product with Love.

The public product page may display a Love count.

There are no public written reviews or star ratings in the initial version.

## 15.2 Displayed Love Count

The system may use an initial displayed Love count in the range of approximately 40–80.

The administrator may:

- Manually configure the displayed count, or
- Use an approved automatic generation mechanism within the configured range.

The displayed Love count MUST represent the Love metric and must not be falsely presented as:

- Purchase count
- Request count
- Review count

## 15.3 Actual Love Events

Actual customer Love events should remain semantically separate from any configured/displayed social-proof count.

A visitor/session/account should generally be limited to one Love reaction per product.

---

# 16. Wishlist

Wishlist is a private "save for later" feature.

Wishlist and Love are separate:

```text
Love      = public social proof
Wishlist  = private customer intent
```

Wishlist should support both guest and registered users where the guest identity is available.

When a guest converts to a registered account without changing the underlying identity, wishlist items should remain associated with that customer identity.

Notify-me functionality for unavailable products is future functionality and is not required for V1.

---

# 17. Conversation Model

Conversation is the continuous communication channel between a customer and Rushayat.

A conversation is NOT the same as an order.

A conversation is also NOT the same as an order context.

### Relationship

```text
Customer
   │
   └── Conversation
          │
          ├── Order Context A
          │      └── Order A
          │
          ├── Order Context B
          │      └── Order B
          │
          └── Historical contexts
```

## 17.1 Active Conversation Rule

A customer may have only **one active purchase conversation at a time**.

Rushayat administrators can handle multiple customer conversations simultaneously.

## 17.2 Conversation Continuity

The same conversation may contain multiple purchase contexts over time.

A completed/cancelled order context does not require creating a completely new conversation. An order context does not automatically expire after a fixed 7-day inactivity period unless a future business decision explicitly introduces such a rule.

---

# 18. Order Context

An Order Context represents one specific purchase attempt/negotiation inside a conversation.

It separates one purchase from another without breaking the customer's continuous communication history.

Possible states:

- ACTIVE
- FINALIZED
- CANCELLED

An active customer should not have two active order contexts simultaneously. No automatic 7-day expiry is imposed by this business specification.

---

# 19. Order

An Order is the finalized commercial transaction.

The order is created/locked after the required confirmation process.

An order contains historical snapshots of the transaction.

The order is distinct from:

- Conversation
- Order Context
- Payment
- Shipment

These entities have separate lifecycles.

---

# 20. Customer Chat Flow

The intended customer purchase flow is:

```text
Product Discovery
      ↓
Product Details
      ↓
Add to Cart
      ↓
Continue to Chat
      ↓
Order Context
      ↓
Availability Check
      ↓
Questions / Product Requests
      ↓
Optional Bargain
      ↓
Final Product + Price Confirmation
      ↓
Delivery Address Selection
      ↓
Payment Arrangement
      ↓
Final Confirmation
      ↓
Order
```

## 20.1 Chat-First Principle

The website should preserve the social-commerce behavior where customers can communicate with Rushayat before payment.

The customer should not be forced into a fully automated checkout flow that removes human interaction.

## 20.2 Chat Evidence

Chat messages and offers are business evidence for:

- Negotiation
- Payment disputes
- Order confirmation
- Customer communication

Therefore they must be retained according to the defined retention rules.

---

# 21. Message Rules

Messages are append-only business records.

## 21.1 Messages MUST NOT

- Be edited by customers.
- Be edited by administrators.
- Be deleted through ordinary customer/admin UI.

This preserves the integrity of the conversation record.

## 21.2 Message Types

The system may support:

- Text
- Image attachment
- System messages

System messages may communicate:

- Payment status
- Bargain status
- Order status
- Shipment status
- Other structured business events

## 21.3 Chat UX

The customer chat should support, where applicable:

- Realtime updates
- Fallback refresh/polling
- Typing indicator
- Unread count
- Read status
- Image attachments
- Admin online/offline state
- Expired chat state

---

# 22. Customer Chat Access and Retention

## 22.1 Customer Access

Customer-facing chat access is available for approximately **30 days** according to the current business decision.

This does not mean business records are immediately deleted after 30 days.

## 22.2 Business Retention

Administrative/business messages should be retained for at least approximately **2 months**.

Paid/confirmed order and payment records may be retained long-term as required for business, accounting, dispute handling, and applicable legal requirements.

Unnecessary personal data should not be retained indefinitely.

---

# 23. Bargain System

Bargaining is a human negotiation feature.

It is not a coupon system.

## 23.1 Bargain Availability

Bargain is **OFF by default**.

An administrator can enable it for special occasions/campaigns such as:

- Eid
- Anniversary
- Other selected business campaigns

The administrator can configure:

- Minimum cart/subtotal threshold
- Maximum discount amount
- Start time
- End time

The customer should not see the administrator's configured maximum discount amount.

## 23.2 Bargain Calculation

The bargain discount applies only to the product subtotal.

It MUST NOT reduce the delivery charge.

Formula:

```text
final_amount = subtotal - discount_amount + delivery_charge
```

The discount MUST NOT exceed the applicable product subtotal.

## 23.3 Bargain Flow

Example:

```text
Customer:
Subtotal = 1300

Customer proposes:
1100

Rushayat:
Accept
OR
Reject
OR
Counter-offer
```

Possible flow:

```text
PENDING
   ↓
COUNTER_OFFER
   ↓
ACCEPTED
   ↓
PAYMENT_PENDING
   ↓
PAID
   ↓
PROCESSING
```

Possible alternative states include:

- REJECTED
- EXPIRED
- CANCELLED

## 23.4 Bargain Evidence

The conversation must retain negotiation history.

The final agreed amount must be stored structurally.

Before payment, the customer must reconfirm:

- Products
- Quantities
- Final agreed product amount
- Delivery charge
- Final payable amount

---

# 24. Conditional Bargain Onboarding

The onboarding tooltip must reflect whether bargaining is currently enabled.

### When Bargain is enabled

> "We chat before you pay — bargain if you like!"

### When Bargain is disabled

> "We chat before you pay — ask us anything!"

The system MUST NOT mention bargaining in this tooltip when bargaining is disabled.

---

# 25. Coupon / Promo Code System

There is no coupon/promo-code system in V1.

The system MUST NOT implement:

- Coupon codes
- Promo codes
- Automatic percentage coupons
- Hidden coupon engines

Bargaining is the intended negotiation-based discount mechanism.

---

# 26. Payment Business Model

Rushayat uses a bKash Merchant account.

The initial website does not depend on a paid bKash API/payment gateway.

Payment is manually submitted and manually verified.

The customer must never provide:

- bKash PIN
- bKash password
- bKash OTP

## 26.1 Payment Methods

The current business supports:

- Full bKash
- Full COD
- Partial payment: delivery charge by bKash + remaining product amount by COD

Availability depends on delivery location.

---

# 27. Dhaka Payment Flow

For deliveries inside Dhaka:

### Option A — Full bKash

```text
Product amount
+
Delivery charge
=
Full amount via bKash
```

### Option B — Full COD

```text
Product amount
+
Delivery charge
=
Full amount through COD
```

CarryBee collects the COD amount according to the delivery arrangement.

---

# 28. Outside-Dhaka Payment Flow

For deliveries outside Dhaka:

### Option A — Full bKash

```text
Product amount
+
Delivery charge
=
Full amount via bKash
```

### Option B — Partial

```text
Delivery charge → bKash in advance
Remaining product amount → COD
```

The payment system must therefore support multiple payment records for one order.

---

# 29. Manual bKash Payment Submission

For a bKash payment, the customer submits:

- Sender bKash number
- Transaction ID
- Paid amount
- Payment screenshot

The payment screenshot is **mandatory**.

The website should clearly communicate that the customer must never provide a PIN or OTP.

---

# 30. Payment Verification

The administrator manually verifies submitted payment.

Payment states may include:

- NOT_REQUIRED
- PENDING
- SUBMITTED
- VERIFIED
- REJECTED

If rejected:

- A rejection reason must be stored.
- The customer must be informed.
- The customer can resolve the issue through chat.
- The customer may resubmit a valid payment attempt.

A rejected payment MUST NOT automatically cancel the order.

One order may have multiple payment attempts.

Example:

```text
Payment Attempt 1
→ REJECTED

Customer resolves issue

Payment Attempt 2
→ SUBMITTED
→ VERIFIED
```

---

# 31. Payment and Order Status Independence

Payment status and order status are separate concepts.

For example:

```text
Order Status:
PAYMENT_PENDING

Payment Status:
REJECTED
```

The system must not collapse both concepts into a single status field.

An order may remain active while a payment attempt is rejected and awaiting correction.

---

# 32. Payment Records

One order may have multiple payment records/attempts. Each rejected or resubmitted attempt remains historically preserved.

This supports:

- Rejected and resubmitted bKash payments
- Delivery-charge advance + COD remainder
- Future payment arrangements

Each payment submission/attempt MUST be retained as a separate payment record; rejected attempts MUST NOT be overwritten.

Payment records should include the applicable:

- Payment method
- Payment status
- Expected amount
- Paid amount
- Sender bKash number where applicable
- Transaction ID where applicable
- Verification administrator
- Verification timestamp
- Rejection reason
- Payment proof reference

---

# 33. No-Return Acknowledgement

Before final confirmation, the customer must explicitly acknowledge:

> "I understand that this order is non-returnable."

The acknowledgement timestamp/record must be associated with final order confirmation.

This is a business/legal-risk mitigation mechanism. The acknowledgement alone must not be assumed to satisfy every applicable legal requirement.

---

# 34. Order Cancellation

## 34.1 Before Payment

A customer may cancel the order before payment according to the applicable order state.

## 34.2 After Payment

After payment, the customer cannot directly cancel the order through the normal customer UI.

Any exceptional request must be handled through communication with Rushayat.

---

# 35. Delivery Model

Rushayat uses **CarryBee** as its courier service.

The initial integration is manual.

No paid CarryBee API dependency is required for V1.

## 35.1 Delivery Charge

Delivery charge:

- Varies by delivery area.
- Is determined/managed by Rushayat.
- Is included in the applicable customer payment/COD amount.
- Must be captured as a historical snapshot for the order/shipment.

## 35.2 CarryBee Settlement

According to the current business operation:

- CarryBee collects COD money.
- CarryBee keeps the delivery charge according to the courier arrangement.
- CarryBee sends the remaining settlement to Rushayat through bKash.

The system must not assume a real-time CarryBee API for V1.

---

# 36. Shipment Management

Administrators can manually enter:

- Courier name
- Consignment/tracking ID
- Delivery area
- Delivery charge
- Shipment status
- Relevant shipment timestamps
- Failure information where applicable

Customer-facing shipment tracking may display relevant tracking information once available.

---

# 37. Order Lifecycle

The order lifecycle is:

```text
PAYMENT_PENDING
        ↓
PROCESSING
        ↓
PACKED
        ↓
SHIPPED
        ↓
OUT_FOR_DELIVERY
        ↓
DELIVERED
```

Possible exceptional state:

```text
CANCELLED
```

Order and shipment status should remain logically separate.

---

# 38. Failed / Returned COD Parcels

A final business policy for failed or returned COD parcels is a separate business decision and is not invented by this specification.

Possible policies previously considered include:

- Requiring bKash advance after a failed COD attempt
- Allowing a re-attempt before applying restrictions
- Applying no penalty

Until explicitly selected by the business owner, the implementation MUST NOT silently invent a blacklist/penalty policy.

---

# 39. Product Requests

If a product is unavailable:

1. Customer may request it.
2. Rushayat reviews the request.
3. Rushayat decides whether it can source the item.
4. Rushayat may accept/reject based on quantity, sourcing cost, and price.
5. Customer may remove the unavailable/requested item.
6. A request does not guarantee fulfillment.

Product requests are associated with the relevant order context.

---

# 40. Checkout / Final Confirmation

The final confirmation step is a critical business boundary.

Before final confirmation, the system should verify:

- Product identity
- Variation identity
- Quantity
- Current price
- Availability
- Accepted bargain, if any
- Delivery address
- Delivery charge
- Payment arrangement
- Final amount
- No-return acknowledgement

The server MUST perform authoritative validation.

The frontend MUST NOT be the authority for:

- Price
- Discount
- Delivery charge
- Payment status
- Authorization
- Stock/availability
- Final order total

---

# 41. Order Price Snapshot

Once the order is finalized:

- Product name is stored as a snapshot.
- Variation name is stored as a snapshot.
- Unit price is stored as a snapshot.
- Quantity is stored.
- Line total is stored.
- Subtotal is stored.
- Bargain discount is stored.
- Delivery charge is stored.
- Final amount is stored.

Later product price changes must not change historical orders.

---

# 42. Customer Order Experience

After successful final confirmation, the customer should receive an order confirmation/receipt experience containing:

- Order number
- Products
- Quantities
- Final price
- Discount if applicable
- Delivery charge
- Total amount
- Delivery address
- Payment arrangement
- Current order status

---

# 43. Customer Order Tracking

The customer should understand high-level progress:

```text
Payment Pending
Processing
Packed
Shipped
Out for Delivery
Delivered
```

The customer should not receive internal administrative notes or sensitive operational information.

---

# 44. Notifications

## 44.1 Customer Notifications

Customer-facing notifications may include:

- Bargain accepted
- Counter-offer received
- Payment submitted
- Payment verified
- Payment rejected
- Order processing
- Order shipped
- Order out for delivery
- Order delivered

Notifications may also be represented as system messages in the conversation.

## 44.2 Administrator Notifications

Administrators should be notified of:

- New order
- Payment submitted
- Payment rejected/resubmitted
- New bargain
- Product request
- New customer message
- Low-stock condition

Initial notification scope is primarily in-app and chat/system notifications.

Browser push notifications are not required for V1.

---

# 45. Customer Feedback

V1 does not include public written reviews or public star ratings.

Customers may submit private product/order feedback visible to administrators.

Private feedback must not be presented publicly as a rating/review.

---

# 46. Customer Account Experience

Potential account areas include:

```text
/account
/account/orders
/account/wishlist
/account/addresses
```

The customer account should prioritize:

- Order history
- Saved addresses
- Wishlist
- Relevant conversations
- Profile information

Guest browsing and purchasing must remain possible.

---

# 47. Homepage UX

The homepage should combine brand introduction and ecommerce discovery.

Recommended structure:

```text
Hero
  ↓
Featured Categories
  ↓
Featured Products
  ↓
Product / Promotion Banner
  ↓
Why Rushayat
  ↓
CTA
  ↓
Footer
```

The homepage must preserve the established visual direction rather than being redesigned into an unrelated style.

---

# 48. Visual Design Direction

The design must feel:

- Premium
- Classy
- Modern
- Warm
- Clean
- Elegant
- Human

## 48.1 Visual Language

Primary visual direction:

- Warm cream background
- Deep brown/charcoal text
- Taupe supporting color
- Muted champagne accent
- Editorial serif display typography
- Clean sans-serif body/UI typography
- Product photography as a visual focus

Suggested palette:

```text
Warm Cream:       #F7F3ED
Deep Brown:       #2A2521
Taupe:            #9B8C7C
Muted Champagne:  #B89B72
```

Suggested typography:

- Cormorant Garamond or similar editorial serif for display
- Inter, DM Sans, or similar clean sans-serif for UI/body

These are design-direction recommendations; implementation may use equivalent fonts if licensing/performance requires it.

---

# 49. Visual Restrictions

Avoid:

- Black/gold cliché luxury styling
- Neon colors
- Excessive gradients
- Excessive motion
- Fake luxury aesthetics
- Heavy decorative animation
- Visually noisy layouts

Motion should feel polished and intentional.

Reduced-motion preferences must be respected.

---

# 50. Responsive and Accessibility Requirements

The website must be mobile-first.

Core interactions must support:

- Responsive layouts
- Keyboard accessibility
- Accessible labels
- Visible focus states
- Sufficient color contrast
- Meaningful alternative text for images
- Accessible form errors
- Touch-friendly controls

The target is WCAG AA-level usability for core interactions.

---

# 51. Loading, Empty, and Error States

Every major customer flow must account for:

### Loading

Use meaningful skeleton/loading states where appropriate rather than relying exclusively on generic spinners.

### Empty

Provide contextual empty-state messaging and a useful next action.

Examples:

- Empty cart → continue shopping
- Empty wishlist → browse products
- No search results → modify search/filter

### Error

Show:

- Human-readable explanation
- Safe error message
- Retry/action where appropriate

Do not expose:

- Stack traces
- Database errors
- Secrets
- Internal infrastructure details

---

# 52. Customer Flow — Complete Reference

```text
LANDING
  ↓
BROWSE / SEARCH
  ↓
PRODUCT DETAILS
  ↓
SELECT VARIATION (IF APPLICABLE)
  ↓
ADD TO CART
  ↓
CART REVIEW
  ↓
CONTINUE TO CHAT
  ↓
ACTIVE CONVERSATION
  ↓
CREATE / UPDATE ORDER CONTEXT
  ↓
CHECK AVAILABILITY
  ↓
PRODUCT REQUEST IF NECESSARY
  ↓
BARGAIN IF ENABLED
  ↓
FINAL PRICE + PRODUCT CONFIRMATION
  ↓
SELECT DELIVERY ADDRESS
  ↓
CALCULATE DELIVERY CHARGE
  ↓
SELECT VALID PAYMENT ARRANGEMENT
  ↓
NO-RETURN ACKNOWLEDGEMENT
  ↓
FINAL CONFIRMATION
  ↓
ORDER CREATED
  ↓
PAYMENT
  ↓
PAYMENT VERIFICATION
  ↓
PROCESSING
  ↓
PACKED
  ↓
SHIPPED
  ↓
OUT FOR DELIVERY
  ↓
DELIVERED
```

---

# 53. Admin Experience — High-Level

The admin interface is a separate operational system.

It should not be exposed through normal customer navigation.

Suggested admin areas:

```text
/admin
/admin/products
/admin/orders
/admin/customers
/admin/conversations
/admin/payments
/admin/shipments
/admin/bargains
/admin/notifications
/admin/analytics
/admin/settings
```

The exact UI and technical authorization model are defined in the architecture/implementation specifications.

---

# 54. Admin Dashboard Business Information

The dashboard should expose:

- Today's sales
- Monthly sales
- Total orders
- Pending payments
- Processing orders
- Out-for-delivery orders
- Delivered orders
- Pending bargains
- Product requests
- Unread messages

---

# 55. Business Analytics

Rushayat should support:

## Sales

- Daily
- Weekly
- Monthly
- Yearly
- Custom date range

## Product Performance

- Views
- Actual Love reactions
- Purchases
- Requests
- Revenue

## Order Funnel

```text
Cart
 ↓
Chat
 ↓
Bargain
 ↓
Confirmed
 ↓
Payment Submitted
 ↓
Paid
 ↓
Delivered
```

Initial analytics should use PostgreSQL data and aggregation rather than requiring a separate analytics platform for core business reporting.

---

# 56. Retention and Privacy Behavior

Current retention decisions:

| Data | Current expectation |
|---|---|
| Customer-facing chat access | ~30 days |
| Admin/business messages | At least ~2 months |
| Payment screenshots | ~2 months |
| Confirmed/paid order records | Long-term as business/legal requirements require |
| Structured payment records | Long-term as business/legal requirements require |
| Aggregated sales statistics | Long-term |
| Unnecessary personal data | Do not retain indefinitely |

Account deletion must not automatically destroy records that Rushayat legitimately needs for business, accounting, disputes, or applicable legal obligations.

Where appropriate, personal data can be removed/anonymized while preserving required business records.

---

# 57. Business Decisions Explicitly Locked

The following decisions are locked for the current V1 scope:

- Guest-first customer experience.
- Optional customer account.
- No SMS OTP.
- Google OAuth supported.
- Email/password fallback supported.
- Human customer chat is core.
- No full AI chatbot.
- One active customer conversation.
- Multiple purchase contexts can exist over the lifetime of a conversation.
- Messages are append-only.
- Offers are negotiation records.
- Bargain is OFF by default.
- Bargain is administrator/campaign controlled.
- Bargain does not reduce delivery charge.
- Coupon system is rejected.
- Exact stock quantities are not customer-visible.
- No stock reservation at cart/chat/bargain stages.
- Product can remain visible while unavailable.
- Requestable products are supported.
- Price must be server-revalidated before final confirmation.
- Historical order prices are immutable.
- Manual bKash payment is used initially.
- Payment screenshot is mandatory.
- bKash PIN/OTP/password must never be collected.
- One order may have multiple payment records/attempts.
- Each payment attempt is preserved as historical evidence; rejected attempts are not overwritten.
- Rejected payment does not automatically cancel an order.
- Dhaka supports full bKash and full COD.
- Outside Dhaka supports full bKash or delivery-charge bKash + product COD.
- CarryBee is initially managed manually.
- Delivery charge varies by area.
- Delivery address is snapshotted into the order.
- Customer cannot directly edit the delivery address after payment.
- Love and Wishlist are separate features.
- No public ratings/reviews in V1.
- Private feedback is allowed.
- Search/recommendation is rule-based, not AI/ML.
- Admin security requires strong authentication and authorization.
- Business-critical values are server authoritative.
- Free scheduled backup is the selected initial backup strategy.

---

# 58. Rejected / Do-Not-Implement Features

Unless explicitly re-approved, the following must not be implemented:

1. Full AI chatbot
2. AI bargain negotiation
3. Coupon/promo-code system
4. Paid bKash gateway dependency in V1
5. Paid CarryBee API dependency in V1
6. SMS OTP
7. Customer-visible exact stock
8. Stock reservation
9. Public ratings
10. Public written reviews
11. Customer-editable historical messages
12. Customer-deletable historical messages
13. Admin-editable historical messages
14. Automatic cancellation after a rejected payment
15. Customer self-edit of delivery address after payment
16. Customer-provided bKash PIN/OTP/password
17. AI/ML recommendation engine
18. Mandatory account creation for normal browsing/purchasing

---

# 59. Glossary

| Term | Definition | Example |
|---|---|---|
| Customer | A person interacting with Rushayat | A person purchasing a bracelet |
| Guest Customer | Customer using the site without a registered account | Anonymous shopper |
| Registered Customer | Customer with a persistent account | Customer using Google login |
| Conversation | Continuous communication channel between a customer and Rushayat | Customer's ongoing chat |
| Order Context | Structured context representing one specific purchase attempt inside a conversation | The Eid jewelry purchase |
| Order | Finalized commercial transaction | Order #RSH-1001 |
| Cart | Temporary collection of intended products before final confirmation | Two earrings and one bag |
| Bargain | Human-negotiated reduction of product subtotal | 1300 proposed as 1100 |
| Coupon | Code-based discount mechanism | Not supported in V1 |
| Love | Public product reaction/social-proof signal | Customer loves a necklace |
| Wishlist | Private save-for-later list | Customer saves a ring |
| Payment | A payment attempt/record associated with an order | bKash payment attempt |
| Payment Status | Lifecycle of a payment record | SUBMITTED → VERIFIED |
| Order Status | Lifecycle of the commercial order | PROCESSING → SHIPPED |
| Shipment | Courier/delivery execution record | CarryBee consignment |
| Delivery Address | Address used for a specific shipment/order | Dhaka delivery address |
| Product Request | Customer request for an unavailable/requestable product | Requesting a sold-out bag |
| Product Variation | Specific purchasable variant of a product | Ring — Silver — Size 8 |
| Stock | Internal quantity available for fulfillment | 5 units |
| Availability | Internal/customer-facing state describing whether a product can currently be sold/requested | AVAILABLE |
| Payment Proof | Evidence submitted for a manual bKash payment | Transaction screenshot |
| Admin | Authorized Rushayat operator | Rushda or Night |
| Final Confirmation | Business boundary at which products, pricing, address, and payment arrangement are confirmed | Customer confirms the final order |

---

# 60. AI Agent Business Rules

Any AI coding agent implementing Rushayat MUST follow these rules.

## 60.1 General

- Read this specification before implementing business features.
- Do not invent business rules.
- Do not reintroduce rejected features.
- Do not silently change business behavior.
- If a requirement is ambiguous, preserve existing business rules and flag the ambiguity rather than inventing a new rule.

## 60.2 Commerce

- Never trust frontend prices.
- Never trust frontend discounts.
- Never trust frontend delivery charges.
- Never trust frontend stock/availability.
- Revalidate all business-critical values on the server.
- Historical order data must remain immutable.
- Do not create stock reservations at cart, chat, or bargain stages.

## 60.3 Chat

- Treat messages as append-only.
- Do not add edit/delete functionality for business messages.
- Treat Conversation, Order Context, and Order as separate entities.
- Do not force a new conversation for every order.
- Do not allow multiple active purchase contexts for the same customer.

## 60.4 Bargain

- Bargain is optional and administrator-controlled.
- Bargain discounts apply only to the product subtotal.
- Bargain discounts must not reduce delivery charges.
- Do not expose the administrator's maximum discount limit to customers.
- Store the final negotiated amount structurally.
- Preserve negotiation history.

## 60.5 Payment

- Payment status and order status are separate.
- One order may contain multiple payment records.
- A rejected payment does not automatically cancel the order.
- Payment screenshots are mandatory for applicable manual bKash payments.
- Never request or store bKash PIN, password, or OTP.
- Do not replace manual V1 payment with a paid payment gateway without explicit approval.

## 60.6 Delivery

- Delivery charge depends on delivery area/business configuration.
- Preserve the delivery charge as part of the historical order/shipment record.
- Do not let customers directly edit an order delivery address after payment.
- CarryBee integration is manual in V1.

## 60.7 Product

- Do not expose exact stock quantities to customers.
- Do not implement "only N left" messaging unless explicitly approved.
- Unavailable products may remain visible.
- Requestable does not mean guaranteed.
- Variation-specific price/availability/stock must be respected where variations exist.

## 60.8 Engagement

- Love is not a purchase count.
- Love is not a review.
- Wishlist is not Love.
- Customer-specific search history must not be exposed to other customers.
- Do not implement AI/ML recommendations in V1.

## 60.9 Authentication

- Guest access must remain supported.
- Do not introduce mandatory signup for normal browsing/purchasing.
- Do not add SMS OTP unless explicitly approved.
- Guest-to-account conversion should preserve identity and existing relevant data.

---

# 61. UX Acceptance Principles

A feature is not complete from a business/UX perspective unless:

- The happy path works.
- Loading state exists.
- Empty state exists where applicable.
- Error state exists.
- Validation feedback exists.
- Mobile layout works.
- Accessibility basics are respected.
- Business-critical values are clearly presented.
- Customer cannot accidentally misunderstand payment obligations.
- Historical transaction information remains accurate.
- The UI does not expose internal/admin-only information.

---

# 62. Critical UX Edge Cases

The implementation must account for at least:

1. Product becomes unavailable after being added to cart.
2. Product price changes after being added to cart.
3. Variation becomes unavailable.
4. Customer requests an unavailable product.
5. Bargain is disabled while a customer is browsing.
6. Bargain campaign expires.
7. Customer receives a counter-offer.
8. Customer rejects a counter-offer.
9. Customer accepts a bargain.
10. Customer submits an invalid bKash payment.
11. Payment is rejected.
12. Customer resubmits payment.
13. Customer attempts to pay the wrong amount.
14. Customer uses a payment arrangement not allowed for the selected location.
15. Delivery address changes before final confirmation.
16. Customer tries to edit the address after payment.
17. Customer abandons an active order context.
18. Customer cancels before payment.
19. Customer attempts cancellation after payment.
20. CarryBee tracking information is not yet available.
21. Shipment status changes.
22. Customer loses/reloads the page during chat.
23. Realtime chat temporarily fails.
24. Customer has unread messages.
25. Guest later registers an account.
26. Customer has multiple historical orders in the same conversation.
27. Two administrators respond to the same customer.
28. A product has no variations.
29. A product has multiple variations with different prices.
30. A product is visible but currently requestable rather than immediately available.

---

# 63. Definition of Business/UX Completeness

The Business & UX specification is considered implemented only when the resulting product behavior satisfies:

- The documented customer journey.
- The documented administrator journey.
- Payment rules.
- Delivery rules.
- Bargain rules.
- Stock/availability rules.
- Address rules.
- Conversation/order-context/order separation.
- Historical data integrity.
- Guest/account behavior.
- Love/Wishlist separation.
- Required loading/error/empty states.
- Accessibility expectations.
- All explicitly locked business decisions.
- All explicitly rejected features remain absent.

---

# 64. Change Management

Any future business change must:

1. Identify the affected business rule.
2. Identify affected UX flows.
3. Identify affected data/entities.
4. Identify affected payment/order/delivery behavior.
5. Identify security/privacy implications.
6. Update this specification before implementation.
7. Update the architecture/database and implementation specifications if affected.
8. Add or update acceptance criteria.
9. Test affected existing flows for regression.

No AI agent should silently modify business rules while implementing code.

---

# 65. End of Business & UX Specification

The next specification defines the technical architecture, database, API contracts, authorization, RLS, security model, and threat model.
