# Rushayat

**Fashion, beauty & accessories — a social commerce storefront and admin system.**

Rushayat is a small, student-run social-commerce business based in Bangladesh that
sells jewelry, beauty and cosmetic products, bags, hand fans, and handmade /
decorative items. Historically, sales have run through Facebook and Instagram,
with customers negotiating price and delivery directly in chat before paying by
**bKash** or choosing **Cash on Delivery (COD)**, then receiving their order via
**CarryBee**.

This repository contains the structured digital storefront and administration
system that turns that workflow into a real, secure web product — while keeping
human conversation as a first-class part of the experience.

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Environment variables](#environment-variables)
- [Documentation](#documentation)
- [QA &amp; verification](#qa--verification)
- [Project status](#project-status)

---

## Overview

The web app is built around the real Rushayat sales flow:

```
Discover (home / shop / search)  →  Product detail  →  Cart
        →  Checkout  →  Order placed  →  Order success
        →  Customer account (addresses, orders, wishlist)
        →  In-app chat for negotiation, confirmation, and follow-up
```

The goal of the V1 is **not** to replace the human, conversational nature of the
business — it is to give it structure: a real catalog, real carts, real orders,
real auth, and a real database, with chat as the place where price and delivery
are agreed before the customer pays.

---

## Features

**Storefront**

- Home, Shop, and Search pages with category browsing
- Product detail pages with variants, media, and stock-aware add-to-cart
- Persistent cart with quantity management
- Checkout flow with address selection, payment method (bKash / COD), and
  delivery confirmation
- Order success page and full order history in the customer account

**Customer account**

- Sign-in / sign-up via Supabase Auth
- Saved addresses (shipping &amp; billing)
- Order history with per-order timeline (`pending → confirmed → paid → shipped → delivered`)
- Wishlist with add / remove

**Chat &amp; negotiation**

- In-app chat (`/chat`) for customer ↔ seller conversation
- Bargain / price-confirmation flow that locks agreed terms before payment
- Append-only message history (messages are evidence, not mutable state)

**Platform**

- Server-side enforcement of business rules; the frontend is untrusted
- Row Level Security (RLS) on all customer-owned tables
- Mock data layer (`src/lib/mock/*`) so the UI can be developed and reviewed
  without a live Supabase project
- Full SEO metadata, OpenGraph image, manifest, favicons, and responsive layout
  via the root `layout.tsx`

---

## Tech stack

| Layer            | Choice                                                   |
| ---------------- | -------------------------------------------------------- |
| Framework        | **Next.js 16** (App Router)                              |
| UI library       | **React 19**                                             |
| Language         | **TypeScript** (strict mode, `@/*` → `./src/*`)          |
| Styling          | **Tailwind CSS v4** (via `@tailwindcss/postcss`)         |
| Auth &amp; data  | **Supabase** (`@supabase/ssr` + `@supabase/supabase-js`) |
| Validation       | **Zod v4**                                               |
| Linting          | **ESLint** with `eslint-config-next` (core-web-vitals + TS) |
| Runtime          | **Node.js ≥ 20.9.0**                                     |

---

## Repository layout

```
.
├── proxy.ts                       # Next.js middleware (Supabase session refresh)
├── next.config.ts                 # Next config (reactStrictMode)
├── tsconfig.json                  # TypeScript config (strict, path alias)
├── eslint.config.mjs              # ESLint flat config
├── postcss.config.mjs             # PostCSS / Tailwind v4 plugin
│
├── src/
│   ├── app/                       # App Router routes
│   │   ├── layout.tsx             # Root layout, SEO metadata, fonts
│   │   ├── page.tsx               # Home
│   │   ├── shop/                  # Catalog listing
│   │   ├── search/                # Search results
│   │   ├── product/[slug]/        # Product detail
│   │   ├── cart/                  # Cart
│   │   ├── checkout/              # Checkout
│   │   ├── order-success/         # Post-checkout confirmation
│   │   ├── chat/                  # In-app chat
│   │   └── account/               # Customer account (page, addresses, orders, wishlist)
│   │
│   ├── components/                # Feature-grouped React components
│   │   ├── account/  cart/  chat/  home/  product/  shared/  shop/
│   │
│   ├── hooks/                     # Custom hooks (useCartCount, useWishlist, useHasMounted)
│   │
│   └── lib/
│       ├── supabase/              # client.ts, server.ts, proxy.ts (session refresh)
│       ├── mock/                  # Mock data layer (addresses, bargain, chat, delivery, orders, payment, session)
│       ├── cart.ts                # Cart domain logic
│       ├── catalog.ts             # Catalog domain logic
│       └── types.ts               # Shared types
│
├── supabase/
│   └── migrations/                # Numbered SQL migrations (apply in order)
│       ├── 0001_core_schema.sql
│       ├── 0002_commerce_orders_payments.sql
│       ├── 0003_security_realtime.sql
│       └── 0004_schema_alignment.sql
│
├── planning/                      # Authoritative master specifications
│   ├── 01-BUSINESS-UX-SPEC.md
│   ├── 02-ARCHITECTURE-DATABASE-SPEC.md
│   ├── 03-IMPLEMENTATION-OPS-SPEC.md
│   └── rushayat-database-schema.md
│
├── design/                        # Brand assets, logos, favicons, mockups
├── public/                        # Static assets (favicons, og-image, manifest)
└── .qa/                           # Playwright CommonJS smoke scripts &amp; reports
```

---

## Getting started

### Prerequisites

- **Node.js ≥ 20.9.0**
- **npm** (or any compatible package manager)
- A **Supabase** project (free tier is enough) — only required once you want
  real auth &amp; data; the mock layer works without it

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in the values for your Supabase project:

- `NEXT_PUBLIC_SUPABASE_URL` — your project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — your publishable / anon key

> `SUPABASE_SECRET_KEY` is **server-only** and intentionally unused in V1. Leave
> it empty unless a server-only privileged workflow needs it. Never commit a
> real value, and never expose it to the browser.

### 3. Apply database migrations (optional, for real data)

Run the SQL files in `supabase/migrations/` against your Supabase project **in
numeric order** (`0001` → `0002` → `0003` → `0004`). You can apply them through
the Supabase SQL editor or the Supabase CLI:

```bash
supabase db push
```

If you skip this step, the app will fall back to the mock data layer in
`src/lib/mock/*` so the UI is still browseable.

### 4. Start the dev server

```bash
npm run dev
```

Open <http://localhost:3000>.

---

## Available scripts

| Script              | Description                                    |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the Next.js dev server with HMR           |
| `npm run build`     | Production build                               |
| `npm run start`     | Run the production build                       |
| `npm run lint`      | Lint the project with ESLint (next config)     |
| `npm run typecheck` | Type-check the project with `tsc --noEmit`     |

---

## Environment variables

| Variable                                | Scope            | Required | Used by                              |
| --------------------------------------- | ---------------- | -------- | ------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`              | Browser + server | Yes (for real data) | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/proxy.ts` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`  | Browser + server | Yes (for real data) | `src/lib/supabase/client.ts`, `src/lib/supabase/server.ts`, `src/lib/supabase/proxy.ts` |
| `SUPABASE_SECRET_KEY`                   | Server only      | No (reserved for V1+) | `src/lib/supabase/server.ts` (privileged workflows only) |

Never put secrets in `NEXT_PUBLIC_*` variables — they are bundled into the
browser. Keep `SUPABASE_SECRET_KEY` empty unless you specifically need it.

---

## Documentation

This README is an entry point. The **authoritative sources of truth** for the
project live in `planning/`:

1. **`planning/01-BUSINESS-UX-SPEC.md`** — business model, customer experience,
   product behavior, chat / bargain rules, payment &amp; delivery rules. Anyone
   touching UX, business rules, or customer flows must follow this.
2. **`planning/02-ARCHITECTURE-DATABASE-SPEC.md`** — system architecture,
   database design, Supabase integration, RLS, API contracts, security model.
   Authoritative for all technical decisions.
3. **`planning/03-IMPLEMENTATION-OPS-SPEC.md`** — implementation order, UI/UX
   system, testing, deployment, operations, and AI coding-agent rules.
   Authoritative for *how* to build and ship.
4. **`planning/rushayat-database-schema.md`** — derived schema artifact. Must
   never contradict File 02.

**Source-of-truth hierarchy:** File 01 controls business &amp; UX, File 02
controls architecture &amp; database, File 03 controls execution. A new
requirement that conflicts with any of them must update the spec first.

---

## QA &amp; verification

The `.qa/` directory contains Playwright-based smoke scripts and reports used
to verify customer flows end-to-end (e.g. `verify-checkout.js`, `e2e.js`,
`account-orders.html`). They are written in CommonJS and are **intentionally
excluded from ESLint** via `eslint.config.mjs` — they are QA harnesses, not
shipped application code.

Findings and run reports are stored as `findings.json` / `findings-final.json`
and `REPORT.md`.

---

## Project status

V1 is actively being developed. By design, the current scope **does not** include:

- a paid payment gateway (orders are placed against bKash / COD records)
- a CarryBee API integration (delivery is recorded manually)
- a full AI chatbot (chat is human-mediated)

These decisions are recorded as architectural principles in
`02-ARCHITECTURE-DATABASE-SPEC.md` §2. Future V1+ work can introduce them
without rewriting the domain model, which is built around append-only messages,
separate payment records, and historically accurate order data.
