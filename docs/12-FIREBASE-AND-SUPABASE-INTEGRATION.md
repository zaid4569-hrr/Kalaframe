# 12 — Firebase & Supabase Integration

KalaFrame pairs **Supabase** (relational system of record) with **Firebase** (real-time client sync, analytics, and push notifications).

---

## 1. Division of Responsibilities

| Capability | Supabase | Firebase |
| :--- | :--- | :--- |
| **Primary Transactional DB** | PostgreSQL (22 tables, ACID, foreign keys, RLS) | — |
| **Authentication & RBAC** | Supabase Auth + `@supabase/ssr` + `admin_roles` | — |
| **Media & Custom Uploads** | Storage (`product-images`, `custom-uploads`) | — |
| **Live Order Status Tracking** | Source of truth (`orders`, `shipping_updates`) | Firestore real-time mirror (`orders/{orderId}`) |
| **Live Inventory Indicator** | Source of truth (`inventory`) | Firestore low-latency stock sync |
| **Push Notifications** | — | Firebase Cloud Messaging (FCM) |
| **Client Analytics** | — | Firebase Analytics / GA4 |

---

## 2. Supabase Clients (`src/lib/supabase/`)

- **`client.ts`**: Browser client (`createBrowserClient`) using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Used for client-side auth state and public/RLS-protected reads.
- **`server.ts`**: Server Component & Route Handler client (`createServerClient`) wired to Next.js `cookies()`. Enforces the logged-in user's RLS context.
- **`admin.ts`**: Service-role client (`SUPABASE_SERVICE_ROLE_KEY`). **Strictly server-only**; used for Razorpay webhooks, `admin_roles` verification, inventory decrements, and generating signed print-fulfillment URLs.

---

## 3. Firebase Clients (`src/lib/firebase/`) & Security Rules

- **`client.ts`**: Initializes Firebase App, Firestore, Analytics (browser-only), and Messaging (FCM) using `NEXT_PUBLIC_FIREBASE_*` keys.
- **`admin.ts`**: Initializes `firebase-admin` using `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` (with `\n` newline normalization). Used by API routes to push order/inventory updates to Firestore and send FCM notifications.
- **`firestore.rules` & `firebase.json`**:
  - Client writes to `orders` and `inventory` collections are **denied** (`allow write: if false;`)—only Firebase Admin SDK (server) can write.
  - Authenticated users can read only their own order tracking documents, or public non-sensitive stock indicators.
