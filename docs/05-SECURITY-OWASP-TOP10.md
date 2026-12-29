# 05 — Security Architecture & OWASP Top 10 Compliance

KalaFrame is engineered with defense-in-depth across the edge proxy, Next.js middleware, API route handlers, and database RLS policies. Below is the explicit mapping to the **OWASP Top 10 (2021)** and specialized e-commerce controls.

---

## 1. OWASP Top 10 Mapping & Mitigations

### A01:2021 — Broken Access Control
- **Mitigation**:
  - Every private API route invokes `requireUser()` or `requireAdmin()` (`src/lib/security/auth-guard.ts`), verifying the JWT with Supabase Auth and querying `admin_roles` server-side.
  - Database-level **Row-Level Security (RLS)** (`002_rls_policies.sql`) ensures users can only read/write rows where `auth.uid() = user_id`, preventing IDOR attacks even if an API handler has a bug.
  - `SUPABASE_SERVICE_ROLE_KEY` is strictly server-only and never exposed to `NEXT_PUBLIC_*`.

### A02:2021 — Cryptographic Failures
- **Mitigation**:
  - All traffic enforced over HTTPS/TLS 1.2–1.3 (`Strict-Transport-Security` header in `next.config.ts` / `nginx.conf`).
  - Razorpay payment signatures and webhooks are verified using constant-time **HMAC-SHA256** comparison against `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`.
  - Passwords and session tokens are managed exclusively by Supabase Auth (bcrypt/Argon2 + signed JWTs in `HttpOnly`, `Secure`, `SameSite=Lax` cookies).

### A03:2021 — Injection (SQLi, XSS, Command Injection)
- **SQL Injection**: All database queries use parameterized Supabase PostgREST queries or parameterized SQL; no string-concatenated SQL exists anywhere in the codebase.
- **Cross-Site Scripting (XSS)**:
  - All user-supplied text (custom frame captions, reviews, addresses, search queries) is validated with Zod and sanitized via `src/lib/security/sanitize.ts` (stripping HTML tags, event handlers, and `javascript:` URIs).
  - React auto-escapes JSX output; `dangerouslySetInnerHTML` is avoided for any user-controlled data.
  - Strict **Content-Security-Policy (CSP)** in `src/middleware.ts` restricts script origins.

### A04:2021 — Insecure Design
- **Mitigation**:
  - **Server-Authoritative Pricing**: `src/lib/pricing/calculator.ts` recalculates all item prices from DB `product_variants`, validates coupons, computes GST and shipping server-side. Client-submitted totals or discounts are completely ignored.
  - **Idempotent Webhooks**: Payment state transitions check current order status to prevent double-fulfillment or replay manipulation.

### A05:2021 — Security Misconfiguration
- **Mitigation**:
  - Security headers enforced on every response via `src/middleware.ts`, `next.config.ts`, `vercel.json`, and `nginx.conf`:
    - `X-Frame-Options: DENY`
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - Production error responses redact stack traces and internal DB error codes.

### A06:2021 — Vulnerable & Outdated Components
- **Mitigation**:
  - Minimal dependency footprint; `npm audit` run in CI/CD prior to deployment.
  - Lockfile (`package-lock.json`) pinned for deterministic builds.

### A07:2021 — Identification & Authentication Failures
- **Mitigation**:
  - Strict rate limiting on `/api/auth/*` endpoints to prevent credential stuffing and brute-force attacks.
  - SSR cookie refresh handled in `src/middleware.ts` via `@supabase/ssr`.
  - Admin access requires explicit `admin_roles` entry with `is_active = true`.

### A08:2021 — Software & Data Integrity Failures
- **Mitigation**:
  - Razorpay webhook payloads verified via HMAC-SHA256 over the raw request body before parsing or updating order state.
  - Environment secrets separated from repository; `.env.example` documents templates only.

### A09:2021 — Security Logging & Monitoring Failures
- **Mitigation**:
  - Structured server-side logging for authentication failures, rate-limit trips (`429`), payment signature mismatches, and admin mutations.
  - `/api/health` endpoint monitored for uptime and dependency degradation.

### A10:2021 — Server-Side Request Forgery (SSRF)
- **Mitigation**:
  - The server does not fetch arbitrary user-supplied URLs. Customizer images must be uploaded directly as binary files, never fetched from user-provided remote URLs.
  - Outbound calls are restricted to allowlisted SDK endpoints (Supabase, Firebase, Razorpay, Upstash).

---

## 2. Rate Limiting Strategy (`src/lib/security/rate-limit.ts`)

- **Backend**: Upstash Redis REST sliding-window limiter in production, with automatic **in-memory LRU fallback** for local development or Redis outages.
- **Per-Route Tiers**:
  - **Auth (`/api/auth/*`)**: Strict limit (e.g., 10 req / min / IP)
  - **Uploads (`/api/uploads/*`)**: 10 req / min / IP
  - **Checkout & Payments (`/api/checkout/*`, `/api/payments/*`)**: 20 req / min / IP
  - **General API (`/api/*`)**: 60–100 req / min / IP
  - **Webhooks**: Exempted from IP rate-limiting or generously capped, protected instead by HMAC signature verification.

---

## 3. CSRF & File Upload Security

### CSRF Protection
- Mutating API routes validate the `Origin` / `Referer` header against `ALLOWED_ORIGINS` (`src/lib/security/sanitize.ts`) in addition to `SameSite=Lax` auth cookies.

### File Upload Hardening (Customizer)
1. **Extension & MIME Allowlist**: Only `.jpg`, `.jpeg`, `.png`, `.webp` allowed.
2. **Magic-Byte Verification**: Server inspects the first bytes of the uploaded buffer (`FF D8 FF` for JPEG, `89 50 4E 47` for PNG, `52 49 46 46 ... 57 45 42 50` for WebP) — spoofed `.exe` or `.svg` files renamed to `.jpg` are rejected with `415 Unsupported Media Type`.
3. **Filename Sanitization**: Original filenames are stripped of path traversal (`../`) and special characters, replaced with UUIDs.
4. **Private Storage**: Uploaded photos are stored in the private `custom-uploads` bucket, never executed as static web assets.
