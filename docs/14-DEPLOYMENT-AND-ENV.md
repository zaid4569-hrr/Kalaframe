# 14 — Deployment & Environment Guide

## 1. Environment Variables Matrix

Refer to [`.env.example`](../.env.example) for the complete template.

| Variable | Scope | Required in Prod | Purpose |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_URL` / `NEXT_PUBLIC_SITE_URL` | Public | Yes | Canonical URLs, sitemap, OG tags |
| `NEXT_PUBLIC_SUPABASE_URL` / `ANON_KEY` | Public | Yes | Client & SSR Supabase access |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server** | Yes | Admin ops, webhooks, signed print URLs |
| `NEXT_PUBLIC_FIREBASE_*` | Public | Recommended | Firestore client, Analytics, FCM |
| `FIREBASE_CLIENT_EMAIL` / `PRIVATE_KEY` | **Server** | Recommended | Firestore Admin sync & FCM |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public | Yes | Razorpay checkout modal |
| `RAZORPAY_KEY_SECRET` / `WEBHOOK_SECRET` | **Server** | Yes | Order creation & HMAC verification |
| `UPSTASH_REDIS_REST_URL` / `TOKEN` | **Server** | Yes | Distributed rate limiting |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | Public | Optional | Google Analytics 4 |
| `NEXT_PUBLIC_META_PIXEL_ID` / `CAPI_TOKEN` | Public/Server | Optional | Meta ad attribution |
| `SMTP_*` / `WHATSAPP_*` | **Server** | Recommended | Order & shipping notifications |
| `CRON_SECRET` / `ALLOWED_ORIGINS` | **Server** | Yes | Internal jobs & strict CSRF origin check |

---

## 2. Deployment Options

### Option A: Vercel (Recommended for Next.js)
1. Connect repository to Vercel; `vercel.json` automatically configures security headers and static caching.
2. Add all environment variables in Vercel Project Settings (mark server secrets as Production/Preview only, never `NEXT_PUBLIC_*`).
3. Configure Razorpay Webhook URL to `https://kalaframe.in/api/webhooks/razorpay`.

### Option B: Docker + Nginx (`nginx.conf`)
1. Build production Next.js bundle (`npm run build`).
2. Run 2+ Next.js container replicas behind Nginx configured with `nginx.conf` (`least_conn` upstream, TLS termination, gzip, and rate-limit zones).
3. Configure Nginx health checks against `GET /api/health`.

---

## 3. Database & Firebase Provisioning Order

1. Create Supabase project -> run `001_initial_schema.sql`, `002_rls_policies.sql`, `003_seed_data.sql`.
2. Create Storage buckets `product-images` (public) and `custom-uploads` (private).
3. Deploy Firestore security rules: `firebase deploy --only firestore:rules`.
4. Seed initial `super_admin` user in `admin_roles` table via Supabase SQL Editor.
