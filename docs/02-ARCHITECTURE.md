# 02 — System Architecture

## 1. Architectural Principles

KalaFrame is built as a **modular monolith on Next.js App Router** backed by managed cloud primitives:
1. **Zero-Trust Client**: The browser never computes authoritative prices, discounts, shipping, or authorization decisions. All mutations pass through Zod-validated Route Handlers.
2. **Defense in Depth**: Security is enforced at three layers—Edge/Proxy (Nginx/Vercel), Next.js Middleware (`src/middleware.ts`), and Database Row-Level Security (Supabase RLS).
3. **Graceful Degradation**: Storefront catalog rendering falls back to `src/data/catalog-fallback.ts` if Supabase environment variables are absent, and rate limiting falls back to an in-memory LRU cache if Upstash Redis is unavailable.
4. **Real-Time Separation of Concerns**: Supabase PostgreSQL is the **System of Record** for transactional data (orders, payments, inventory); Firebase Firestore serves as the **Real-Time Projection** for live order tracking and admin notifications.

---

## 2. High-Level System Diagram

```
+-----------------------------------------------------------------------+
|                         CLIENT (Browser / Mobile)                     |
|  Next.js App Router UI  |  Canvas/SVG Customizer  |  GA4 / Meta Pixel |
+-----------------------------------------------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|                     EDGE / REVERSE PROXY LAYER                        |
|   Vercel Edge / Nginx (least_conn, TLS 1.3, Gzip, Static Caching)     |
+-----------------------------------------------------------------------+
                                    |
                                    v
+-----------------------------------------------------------------------+
|                      NEXT.JS MIDDLEWARE (src/middleware.ts)           |
|  • CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy    |
|  • /api/* Sliding-Window Rate Limiting (Upstash Redis / LRU)          |
|  • Supabase SSR Session Cookie Refresh                                |
+-----------------------------------------------------------------------+
           |                                             |
           v                                             v
+---------------------------+               +---------------------------+
|  RSC Pages & Storefront   |               |   API Route Handlers      |
|  • Homepage (13 sections) |               |  • /api/auth/*            |
|  • Catalog & PDP          |               |  • /api/cart/*            |
|  • Customizer Studio      |               |  • /api/checkout/*        |
|  • Account & Order Track  |               |  • /api/payments/*        |
|  • Admin Dashboard        |               |  • /api/uploads/*         |
+---------------------------+               |  • /api/admin/*           |
                                            |  • /api/health            |
                                            +---------------------------+
                                                         |
        +--------------------+--------------------+------+-------+
        |                    |                    |              |
        v                    v                    v              v
+---------------+   +----------------+   +--------------+  +------------+
|   Supabase    |   |    Firebase    |   |   Razorpay   |  |  Upstash   |
| • PostgreSQL  |   | • Firestore    |   | • Orders API |  |  Redis     |
| • Auth        |   | • FCM Push     |   | • Webhooks   |  | • Rate     |
| • Storage     |   | • Analytics    |   | • Refunds    |  |   Limits   |
+---------------+   +----------------+   +--------------+  +------------+
```

---

## 3. Directory Structure

```text
.
├── docs/                       # Architecture, security, API, and ops documentation
├── public/
│   └── images/products/        # Local SVG/raster product visuals
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       ├── 002_rls_policies.sql
│       └── 003_seed_data.sql
├── src/
│   ├── app/                    # Next.js App Router pages & /api/* route handlers
│   │   ├── api/health/         # Liveness & readiness probe
│   │   ├── globals.css         # Brand tokens & Tailwind base
│   │   ├── layout.tsx          # Root layout, fonts, metadata, analytics
│   │   └── page.tsx            # 13-section storefront homepage
│   ├── components/
│   │   ├── home/               # Homepage section components
│   │   ├── layout/             # AnnouncementBar, Header, Footer
│   │   └── ui/                 # Reusable Button, Badge, Card, StarRating
│   ├── data/
│   │   └── catalog-fallback.ts # Typed fallback catalog for offline/pre-env dev
│   ├── lib/
│   │   ├── firebase/           # client.ts & admin.ts
│   │   ├── pricing/            # calculator.ts (authoritative INR/GST/shipping)
│   │   ├── security/           # rate-limit.ts, validation.ts, sanitize.ts, auth-guard.ts
│   │   └── supabase/           # client.ts, server.ts, admin.ts
│   ├── middleware.ts           # Security headers, rate limit, session refresh
│   └── types/
│       └── database.ts         # Generated/typed Supabase schema interfaces
├── firebase.json               # Firebase project configuration
├── firestore.rules             # Firestore security rules
├── nginx.conf                  # Production reverse proxy & load balancing
└── vercel.json                 # Vercel edge caching & header rules
```

---

## 4. Core Request Flows

### A. Catalog Read Flow
1. Server Component requests products/categories via `src/lib/supabase/server.ts`.
2. If Supabase is configured, data is fetched using `anon` key respecting public-read RLS policies.
3. If Supabase env vars are missing or unreachable during local preview, the loader seamlessly returns `catalog-fallback.ts` so the UI never crashes.

### B. Customizer Upload Flow
1. User selects frame size/finish and uploads an image (`JPEG`/`PNG`/`WebP`).
2. Client validates file size/type for immediate UX feedback and renders live preview.
3. Server endpoint validates MIME type, inspects **magic bytes** (`src/lib/security/sanitize.ts`), sanitizes the filename, and stores the file in the private `custom-uploads` Supabase Storage bucket.
4. A `product_customizations` record links the uploaded asset path, crop coordinates, and custom text to the cart item.

### C. Checkout & Payment Flow
1. Client submits `cart_id`, `address_id`, and optional `coupon_code`.
2. Server runs `src/lib/pricing/calculator.ts` to compute subtotal, coupon discount, GST, and shipping in INR.
3. Server creates a pending `orders` row and a Razorpay Order (`amount` in paise).
4. Client completes Razorpay modal -> posts `razorpay_payment_id`, `razorpay_order_id`, `razorpay_signature`.
5. Server verifies HMAC-SHA256 signature, marks order paid, decrements `inventory`, and syncs status to Firestore.
6. Razorpay webhook acts as an idempotent backup in case the client browser closes before verification completes.
