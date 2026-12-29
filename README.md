# KalaFrame — Personalized Photo Frames, Car Enthusiast Art & Custom Decor

KalaFrame is a production-grade Indian e-commerce platform built for personalized photo frames, automotive/car enthusiast frames, wall art, custom photo gifts, personalized accessories, and handcrafted home decor.

Designed around a warm minimalist Indian aesthetic (`#FAF8F5` warm ivory, `#141413` deep charcoal, `#B45309` burnished brass/terracotta), KalaFrame combines a high-converting 13-section storefront, a live interactive customizer engine, server-authoritative INR/GST pricing, Razorpay checkout, dual Supabase + Firebase persistence, and OWASP Top 10 security controls.

---

## Key Features

- **13-Section Storefront**: Announcement bar, sticky search/account/wishlist/cart header, hero showcase, featured categories, best sellers, personalized frame collections, new arrivals, promo banners, trust pillars, customer testimonials, social gallery, newsletter, and full footer.
- **Interactive Customizer Engine**: Live preview for frame styles, sizes, borders/matting, orientation, custom photo upload (with magic-byte validation), and custom engraving/caption text.
- **Server-Authoritative Pricing & Checkout**: All subtotals, coupon discounts, GST calculations, and shipping rules are computed server-side in INR (paise precision for Razorpay) with HMAC-SHA256 payment signature verification and idempotent webhooks.
- **Dual Persistence Architecture**:
  - **Supabase**: PostgreSQL (22 normalized tables with RLS), Supabase Auth, and private/public Storage buckets (`product-images`, `custom-uploads`).
  - **Firebase**: Cloud Firestore for real-time order status & inventory sync, Analytics, and FCM push notifications.
- **Hardened Security**: Sliding-window rate limiting (Upstash Redis REST + in-memory LRU fallback), Zod schema validation, XSS/HTML sanitization, magic-byte image inspection, strict CSP & security headers, and RBAC via `admin_roles`.
- **Admin Operations**: Product/variant/inventory CRUD, order fulfillment & shipping tracking, coupon management, review moderation, and store settings.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js (App Router), React, TypeScript |
| **Styling** | Tailwind CSS, `lucide-react`, `Space Grotesk` + `Inter` |
| **Database & Auth** | Supabase (PostgreSQL + RLS + Auth + Storage) |
| **Real-Time & Push** | Firebase (Firestore, Firebase Admin SDK, FCM) |
| **Payments** | Razorpay (UPI, Cards, Netbanking, Wallets, Webhooks) |
| **Rate Limiting** | Upstash Redis REST (with LRU in-memory fallback) |
| **Validation** | Zod |
| **Testing** | Vitest |
| **Edge / Proxy** | Vercel Edge / Nginx (`least_conn` + rate limiting) |

---

## Quickstart

### 1. Prerequisites
- Node.js 20+ and `npm`
- Supabase project (for PostgreSQL, Auth, and Storage)
- Firebase project (optional for local dev; recommended for real-time order sync)
- Razorpay test keys (for checkout & webhook testing)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
```bash
cp .env.example .env.local
```
Fill in your Supabase, Firebase, Razorpay, and Upstash Redis credentials in `.env.local`. Note that the storefront includes a typed catalog fallback (`src/data/catalog-fallback.ts`) so product browsing works immediately even before Supabase keys are configured.

### 4. Apply Database Migrations & Seed Data
Run the SQL migrations in order in your Supabase SQL Editor or via Supabase CLI:
1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_rls_policies.sql`
3. `supabase/migrations/003_seed_data.sql`

### 5. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 6. Run Tests & Typecheck
```bash
npm run test
npx tsc --noEmit
```

---

## Architecture Overview

```
Browser (Next.js Client + Customizer + GA4/Meta Pixel)
   │
   ▼
Edge / Reverse Proxy (Vercel / Nginx: TLS, Gzip, Static Cache, Rate Limit)
   │
   ▼
Next.js Middleware (Security Headers, CSP, Supabase Session Refresh, /api/* Rate Limit)
   │
   ├──► Server Components & API Route Handlers (Zod Validation + Auth/Admin Guards)
   │       ├──► Pricing Calculator (Authoritative INR, Coupons, GST, Shipping)
   │       ├──► Supabase (PostgreSQL + RLS + Storage)
   │       ├──► Firebase Admin (Firestore Real-Time Order/Inventory Sync + FCM)
   │       ├──► Razorpay API (Orders, HMAC-SHA256 Verification, Webhooks)
   │       └──► Upstash Redis (Distributed Sliding-Window Rate Limiter)
```

---

## Documentation Index

| Document | Description |
| :--- | :--- |
| [01-DESIGN.md](docs/01-DESIGN.md) | Brand identity, color tokens, typography, 13-section homepage & UX patterns |
| [02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | System architecture, App Router structure, data flow & fallback strategy |
| [03-DATABASE-SCHEMA.md](docs/03-DATABASE-SCHEMA.md) | 22-table PostgreSQL ERD, constraints, indexes, triggers & RLS policies |
| [04-API-SPECIFICATION.md](docs/04-API-SPECIFICATION.md) | REST API contracts, auth requirements, Zod schemas & error codes |
| [05-SECURITY-OWASP-TOP10.md](docs/05-SECURITY-OWASP-TOP10.md) | Complete OWASP Top 10 mapping, rate limiting, CSRF/XSS/SQLi & upload security |
| [06-CUSTOMIZER-ENGINE.md](docs/06-CUSTOMIZER-ENGINE.md) | Live frame customizer, canvas/SVG preview, upload validation & pricing |
| [07-PAYMENT-AND-CHECKOUT.md](docs/07-PAYMENT-AND-CHECKOUT.md) | Server-side INR/GST pricing, Razorpay order flow, signature & webhook handling |
| [08-AUTHENTICATION-AND-RBAC.md](docs/08-AUTHENTICATION-AND-RBAC.md) | Supabase Auth, SSR cookies, `admin_roles` RBAC & RLS enforcement |
| [09-SEO-AND-MARKETING.md](docs/09-SEO-AND-MARKETING.md) | Metadata, JSON-LD, sitemap, UTM tracking, GA4 & Meta Pixel integration |
| [10-ADMIN-DASHBOARD.md](docs/10-ADMIN-DASHBOARD.md) | Admin workflows: catalog, inventory, orders, coupons, reviews & settings |
| [11-SCALABILITY-AND-LOAD-BALANCING.md](docs/11-SCALABILITY-AND-LOAD-BALANCING.md) | Horizontal scaling, Nginx `least_conn`, Redis caching & DB indexing |
| [12-FIREBASE-AND-SUPABASE-INTEGRATION.md](docs/12-FIREBASE-AND-SUPABASE-INTEGRATION.md) | Dual-database responsibilities, Firestore sync & security rules |
| [13-TESTING-AND-QA.md](docs/13-TESTING-AND-QA.md) | Vitest unit/integration strategy, security tests & pre-release QA checklist |
| [14-DEPLOYMENT-AND-ENV.md](docs/14-DEPLOYMENT-AND-ENV.md) | Vercel & Docker/Nginx deployment, env var matrix & CI/CD pipeline |
| [15-OPERATIONS-AND-RUNBOOK.md](docs/15-OPERATIONS-AND-RUNBOOK.md) | Health checks, incident response, payment reconciliation & backups |
