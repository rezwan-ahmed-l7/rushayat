# Rushayat — Full UI/UX Redesign Specification

**Status:** Planning only — implementation deferred

## 1. Decision

The full website redesign is intentionally **not being implemented now**.

Backend/data integration should continue first. The redesign will be implemented later, after core customer/admin workflows are connected to the real backend.

Recommended sequence:

Supabase Project → Live Migrations/RLS/Storage → Google Auth → Customer Profile/Address → Wishlist + Cart → Chat + Realtime → Bargain → Checkout + Orders → Payment Proof/Verification → Admin Products → Orders/Payments → Shipment → Notifications → Analytics → Full E2E/Security QA → **FULL UI/UX REDESIGN** → Final UI/UX QA → Deployment

This avoids redesigning screens repeatedly while their underlying data contracts are still changing.

## 2. Redesign Goals

The future redesign must make Rushayat:
- more modern
- more premium
- more distinctive
- more interactive
- easier to understand and shop
- stronger on mobile
- visually consistent across customer and admin areas
- fast, accessible, and usable
- faithful to Rushayat's social-commerce identity

### Non-negotiable quality rule

**The redesign must not be a downgrade.**

Existing useful functionality, business rules, accessibility improvements, SEO improvements, responsive fixes, and good interaction patterns must be preserved unless a deliberate improvement is documented.

Modern visual treatment must support hierarchy and usability, not exist only for decoration.

## 3. Source-of-Truth Hierarchy

Use this priority when implementing:
1. planning/01-BUSINESS-UX-SPEC.md
2. planning/02-ARCHITECTURE-DATABASE-SPEC.md
3. planning/03-IMPLEMENTATION-OPS-SPEC.md
4. this redesign specification
5. existing implementation where it does not conflict with the above

This document governs presentation and interaction, not business-rule changes.

## 4. Rushayat Identity

Rushayat is a student-run social-commerce storefront. It should feel like a real brand, not a generic ecommerce template.

Direction:
- elegant
- editorial
- warm
- premium
- contemporary
- human
- slightly artistic
- approachable rather than corporate

The visual language must work across jewelry, accessories, beauty/cosmetic-related products, bags, hand fans, and handmade/decorative products.

## 5. Existing Brand Assets

Current assets include:
- design/rushayat-logo-butterfly.svg
- design/butterfly.svg

Existing flower/watermark assets may also be used where already available.

### Asset usage rules

Do not simply paste SVGs into random sections.

Assets may be used through:
- normal image placement
- CSS backgrounds
- masks
- low-opacity decorative layers
- section framing
- watermark composition
- responsive positioning
- cropped/partial placement
- subtle motion

Use them selectively.

### New watermark rule

**Never introduce a new watermark/flower/butterfly decorative asset without first notifying the owner.**

If existing assets are insufficient:
1. stop before adding the new asset
2. tell the owner what type of asset is needed and where it would be used
3. wait for the owner to provide/approve it
4. only then integrate it

## 6. Design System

Establish the system before page-by-page redesign.

### Typography
Define display headings, body text, navigation, buttons, prices, metadata, line-height, letter-spacing, and responsive type.

Typography should provide most of the premium feel before effects are added.

### Color
Keep the warm Rushayat direction:
- warm cream / ivory foundations
- brown / taupe support tones
- restrained dark text
- controlled accent/gold treatment
- muted surfaces where appropriate

Avoid loud gradient-heavy fashion-template styling.

### Spacing
Define consistent page gutters, section spacing, card spacing, form spacing, mobile spacing, containers, and content density.

### Surfaces
Use a controlled hierarchy of flat, elevated, bordered, and translucent surfaces.

Glass/frosted-glass may be used where it genuinely improves hierarchy or atmosphere. Do not use glass everywhere.

### Motion
Use purposeful motion for reveal, hover feedback, image transitions, menus, drawers/sheets, cart changes, wishlist/love feedback, loading, and state changes.

Motion must be short, smooth, interruptible, accessible, performance-conscious, and compatible with reduced-motion preferences.

## 7. Global Navigation

Redesign:
- desktop header
- mobile header
- navigation hierarchy
- search
- wishlist
- cart
- account
- mobile menu
- contextual/sticky actions

Requirements:
- important actions remain discoverable
- admin navigation remains hidden from customers
- no horizontal overflow
- mobile navigation is genuinely usable
- active state is clear
- header does not consume excessive viewport height

## 8. Homepage / Landing-Home Hybrid

Preserve the hybrid landing + storefront entry.

Redesign:
1. hero
2. brand introduction
3. category discovery
4. featured products
5. editorial/product storytelling
6. Love/social proof where appropriate
7. unavailable/requestable discovery where useful
8. existing Rushayat quote — **preserve**
9. Instagram/social section
10. final shopping/contact CTA
11. footer

The hero should establish the brand immediately without overwhelming the user. Butterfly/flower assets should be compositional, not overloaded decoration.

## 9. Shop

Redesign:
- page header
- category navigation
- search/filter
- sort
- product grid
- product cards
- availability states
- loading state
- empty state
- mobile filter/sort interaction

Cards should clearly communicate image, name, price, relevant variation information, availability/requestability, Love, and shopping action.

Never expose exact stock quantities.

## 10. Search

Make search a first-class experience:
- clear search field
- useful result hierarchy
- category/context awareness
- no-result state
- loading state
- mobile-friendly controls
- keyboard/accessibility support

Do not add animation that unnecessarily delays results.

## 11. Product Detail

Redesign:
- gallery
- imagery hierarchy
- title
- price
- variation selector
- availability
- details
- Love
- add-to-cart
- requestable CTA
- unavailable messaging
- related products

Variation-specific image/price information must remain clear. Requestable is not the same as purchasable. Do not imply stock reservation.

Mobile must keep the primary shopping action easy to reach.

## 12. Wishlist

Redesign:
- saved product grid
- Love state
- empty state
- quick shopping actions
- authenticated/guest state messaging

Wishlist remains private.

Love is a reaction, not a purchase metric or public rating/review system.

## 13. Cart

Redesign:
- item hierarchy
- variation display
- quantity control
- remove action
- price summary
- checkout CTA
- empty cart
- requestable/unavailable handling
- guest/authenticated states

Do not imply stock reservation.

If server validation changes an item state or price, explain it instead of silently changing it.

## 14. Checkout

Redesign the complete flow:
1. customer information
2. phone
3. address
4. delivery/location details
5. payment method
6. payment requirements
7. order summary
8. confirmation

COD remains supported according to applicable business rules.

bKash remains manual/direct verification rather than a paid gateway integration.

Never request bKash PIN, bKash OTP, or banking passwords.

Clearly distinguish product/order amount, delivery charge, bKash amount, and COD remainder where applicable.

## 15. Payment Proof

Redesign:
- transaction ID
- sender bKash number
- proof/screenshot upload
- upload requirements
- verification state
- pending/verified/rejected states
- correction guidance

Payment proof is sensitive operational data and must never be publicly exposed.

## 16. Chat

Chat is a core Rushayat experience.

Redesign:
- conversation entry
- purchase context
- message list
- composer
- order/cart context
- payment context
- system/status messages
- loading/reconnection
- closed/expired state
- mobile keyboard behavior

Human communication should feel intentional and trustworthy.

Do not turn Rushayat into a generic AI chatbot.

## 17. Bargain

Bargain remains optional and controlled by Rushayat.

Redesign:
- offer entry
- offer status
- counter offer
- accept/reject
- final agreed price
- expiry/state messaging
- connection to purchase conversation

Do not expose internal campaign limits or hidden discount caps. Do not invent AI bargain pricing.

## 18. Customer Account

Redesign:
- account overview
- profile/identity
- address
- wishlist
- orders
- order details
- payment status
- shipment status
- conversation access
- sign-out

Account should feel like the same Rushayat brand, not a separate dashboard template.

## 19. Login / Authentication

Redesign:
- Google sign-in
- future email/password fallback if enabled
- guest shopping/checkout messaging
- loading/error states
- safe redirect behavior

Guest checkout must remain visible and understandable. Do not force account creation unnecessarily.

## 20. Orders / Tracking

Redesign:
- order list
- order detail
- item snapshots
- payment status
- delivery status
- courier/consignment information when available
- customer conversation access

Historical order data must remain historically accurate.

## 21. Footer

Make the footer compact, useful, branded, responsive, and accessible.

Social links must use configured values. Never hardcode temporary social URLs/usernames when settings provide configurable values.

## 22. Customer State Design

Every important screen should have designed states for:
- loading
- empty
- error
- success
- unavailable
- requestable
- authentication required
- offline/reconnecting where relevant
- expired
- pending verification

Avoid generic browser-like error presentations.

## 23. Mobile-First Interaction

Review every screen for:
- thumb reach
- sticky actions
- bottom sheets
- drawers
- filter controls
- chat composer
- image gallery gestures
- button size
- safe spacing
- keyboard overlap
- no horizontal scroll
- readable pricing
- one-handed shopping flow

Desktop should not simply be scaled down to mobile.

## 24. Admin UI

Use the same Rushayat design language with higher information density.

Areas:
- dashboard
- products
- categories
- orders
- customers
- conversations
- payments
- shipments
- bargains
- notifications
- analytics
- settings

Requirements:
- admin-only backend authorization remains enforced
- no fake business data
- useful empty/loading/error states
- responsive sidebar/navigation
- usable dense tables
- clear destructive-action confirmation
- obvious operational states
- minimal unnecessary exposure of sensitive data

## 25. Automation / Smart Interaction

Automation means reducing repetitive effort, not replacing human commerce.

Good future automation:
- automatic cart/order context in chat
- automatic order summaries from authoritative data
- automatic payment-state presentation
- automatic status progression display
- automatic social-link rendering from settings
- automatic image/state handling
- automatic empty/loading/error transitions
- contextual actions based on real state

Do not add:
- fake AI recommendations
- AI bargain pricing
- fake automation claims
- automated customer decisions that conflict with human commerce

## 26. Interaction Quality

Major actions should provide appropriate feedback:
- tap/click feedback
- loading
- success
- failure explanation
- disabled state
- safe optimistic feedback where appropriate
- retry paths where appropriate

Avoid excessive toast notifications. Use inline feedback for important transactional information.

## 27. Accessibility

Preserve and improve existing accessibility:
- semantic HTML
- keyboard navigation
- visible focus
- sufficient contrast
- accessible labels
- heading hierarchy
- dialog focus management
- reduced-motion support
- meaningful screen-reader state changes
- adequate touch targets
- no color-only status communication

## 28. Performance

Do not trade performance for visual effects.

Priorities:
1. fast initial content
2. optimized images
3. minimal client JavaScript where possible
4. server rendering where appropriate
5. lazy-load non-critical media
6. avoid expensive large-area blur/filter effects
7. avoid unnecessary animation loops
8. preserve SEO

## 29. Protected Business Decisions

Unless separately approved, visual redesign must not change:
- business rules
- payment rules
- COD availability
- bKash manual verification
- bargain rules
- stock visibility policy
- requestable behavior
- guest checkout
- authentication model
- customer/admin authorization
- chat privacy
- wishlist privacy
- Love meaning
- delivery-charge ownership
- CarryBee operational model
- no Return/Refund Policy page
- no response-time promise
- no Case Studies page
- no Team Photo section
- no ads

## 30. Implementation Strategy

Do not rewrite the entire frontend in one uncontrolled change.

### Phase A — Foundation
Audit components; establish tokens, typography, surfaces, buttons, forms, cards, navigation primitives, and motion primitives.

### Phase B — Core Customer Journey
Homepage → Shop → Search → Product → Wishlist → Cart

### Phase C — Conversion
Checkout → Address → Payment → Proof Upload → Confirmation

### Phase D — Human Commerce
Chat → Bargain → Account → Orders → Shipment state

### Phase E — Admin
Shell → Dashboard → Products → Orders → Customers → Conversations → Payments → Shipments → Bargains → Notifications → Analytics → Settings

### Phase F — Polish
Mobile refinement → motion → skeletons → empty/error states → accessibility → performance → consistency

### Phase G — Verification
Unit tests → typecheck → lint → production build → E2E → mobile viewport checks → visual regression/gut-check → broken-link check → accessibility check

## 31. New Asset Gate

Before implementation, inspect the existing design assets.

If the design can be achieved with current Rushayat assets, use them.

If a new watermark/flower/butterfly asset would materially improve the design:
**do not add it immediately. Notify the owner first and wait for the asset/approval.**

## 32. Acceptance Criteria

The redesign is complete only when:
- visibly more polished than the current UI
- no useful customer workflow is lost
- no business rule is accidentally changed
- desktop and mobile are both polished
- navigation is clearer
- shopping actions are easier to find
- transactional states are clearer
- chat feels trustworthy
- admin is coherent
- accessibility is preserved/improved
- performance remains acceptable
- no horizontal overflow exists
- no dead links or broken states exist
- no fake data is presented as real
- no unauthorized admin access is introduced
- no new watermark asset was added without approval
- tests/build/QA pass

## 33. Final Principle

Rushayat should not look like “another ecommerce template with a logo.”

It should feel like **Rushayat — a warm, premium, human social-commerce brand with a modern digital storefront.**

The strongest redesign should come primarily from composition, typography, spacing, imagery, hierarchy, interaction quality, and restrained motion. Glass, blur, gradients, and translucency are supporting tools, not the identity itself.

## 34. Implementation Trigger

This document is a planning artifact.

Do not begin the full redesign merely because this file exists.

Start implementation only when the project owner explicitly requests the **Full UI/UX Redesign** phase.

When that happens, re-audit the current main branch before modifying UI because backend integration completed since this document was written may change the correct implementation approach.
