# 15 — Operations & Incident Runbook

## 1. Health Monitoring
- **Endpoint**: `GET /api/health`
- **Expected Response**: `200 OK` with `{ "status": "ok", "timestamp": "...", "checks": { ... } }`.
- **Alerting**: Configure uptime monitor (BetterStack / UptimeRobot / Vercel Monitoring) to poll `/api/health` every 60 seconds and alert on 2 consecutive non-200 responses.

---

## 2. Common Incidents & Playbooks

### Incident 1: Payment Captured by Razorpay, Order Still `pending` in DB
- **Cause**: Customer closed browser before `/api/payments/verify` finished, and webhook delivery was delayed or failed.
- **Resolution**:
  1. Check Razorpay Dashboard -> Webhooks for `/api/webhooks/razorpay` delivery logs.
  2. Verify `RAZORPAY_WEBHOOK_SECRET` matches the active webhook secret in Razorpay.
  3. Trigger webhook redelivery from Razorpay Dashboard (the endpoint is idempotent).

### Incident 2: Elevated `429 Too Many Requests` Responses
- **Cause**: Traffic spike, aggressive bot scraping, or misconfigured proxy IP forwarding (`x-forwarded-for`).
- **Resolution**:
  1. Confirm Nginx/Vercel is forwarding real client IP in `x-forwarded-for`.
  2. Check Upstash Redis latency and connection quota.
  3. Temporarily adjust route limits in `src/lib/security/rate-limit.ts` if legitimate traffic is throttled.

### Incident 3: Supabase Unavailable / Catalog Not Loading
- **Behavior**: Storefront automatically degrades to `src/data/catalog-fallback.ts` for browsing, while checkout/auth remain paused.
- **Resolution**: Check Supabase status page, Supavisor pooler saturation, and `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` validity.

### Incident 4: Customizer Upload Rejections (`415` / `413`)
- **Cause**: User uploading HEIC/AVIF or >10 MB raw camera files.
- **Resolution**: Confirm expected behavior (only JPEG/PNG/WebP <= 10 MB are permitted for security). Advise user or adjust `MAX_UPLOAD_BYTES` if business requirements change.

---

## 3. Backups & Key Rotation

- **PostgreSQL Backups**: Enable Supabase Point-in-Time Recovery (PITR) and daily automated backups in production.
- **Secret Rotation**:
  - Rotate `SUPABASE_SERVICE_ROLE_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, and `CRON_SECRET` quarterly or immediately upon suspected exposure.
  - Deploy updated environment variables before revoking old keys to avoid zero-downtime webhook failures.
