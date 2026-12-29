# 11 — Scalability & Load Balancing

## 1. Horizontal Scaling Strategy
KalaFrame's Next.js application tier is **stateless**:
- Authentication sessions live in encrypted Supabase SSR cookies.
- Rate-limiting counters live in **Upstash Redis** (distributed across all instances).
- Uploaded media lives in **Supabase Storage** (CDN-backed).
- Real-time order/inventory state lives in **Cloud Firestore**.

Because no session or file state is stored on local container disk, multiple Next.js instances can scale horizontally behind a load balancer without sticky sessions.

---

## 2. Load Balancing (`nginx.conf` & `vercel.json`)

### Self-Hosted / Containerized Nginx (`nginx.conf`)
- **Algorithm**: `least_conn` routes incoming requests to the upstream Next.js instance with the fewest active connections, preventing slow image-upload or checkout requests from piling up on one worker.
- **Health Probes**: Upstream health is monitored via `GET /api/health`.
- **Edge Offloading**:
  - Static assets (`/_next/static/*`, `/images/*`) served with long-lived `Cache-Control: public, max-age=31536000, immutable`.
  - Gzip/Brotli compression enabled for HTML, CSS, JS, JSON, and SVG payloads.
  - Nginx `limit_req_zone` provides a first-line volumetric DDoS/flood shield before traffic even reaches Node.js.

### Vercel Edge (`vercel.json`)
- Automatic global edge CDN caching for static assets and ISR/SSR storefront routes.
- Security headers applied at the edge layer alongside `src/middleware.ts`.

---

## 3. Database & Caching Optimizations

- **PostgreSQL Indexes**: Composite indexes on high-traffic queries (`products(category_id, is_active)`, `orders(user_id, created_at DESC)`, `payments(razorpay_order_id)`).
- **Connection Pooling**: Use Supabase's Supavisor connection pooler (Transaction mode on port `6543`) for serverless/high-concurrency environments.
- **Redis Rate-Limit & Hot-Path Caching**: Upstash Redis REST API works over HTTP, avoiding TCP connection exhaustion in serverless functions.
- **Catalog Fallback**: `src/data/catalog-fallback.ts` guarantees zero downtime on the storefront homepage even during transient DB maintenance.
