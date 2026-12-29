# 13 — Testing & Quality Assurance

## 1. Testing Pyramid

| Layer | Tooling | Focus Areas |
| :--- | :--- | :--- |
| **Static Analysis** | TypeScript (`tsc --noEmit`), ESLint | Type safety across `database.ts`, API contracts, and React props |
| **Unit Tests** | Vitest | Pricing calculator (`calculator.ts`), Zod schemas (`validation.ts`), sanitizer & magic-byte checks (`sanitize.ts`), rate limiter (`rate-limit.ts`) |
| **Integration Tests** | Vitest + Route Handlers | Checkout order creation, Razorpay HMAC verification, webhook idempotency, `requireAdmin` RBAC guards |
| **Manual / UAT** | Browser + Razorpay Test Mode | 13-section homepage, customizer upload/crop, UPI/card test checkout, admin fulfillment |

---

## 2. Critical Test Suites

1. **Pricing & Tax Calculator (`src/lib/pricing/calculator.ts`)**:
   - Rejects negative quantities or unknown `variant_id`.
   - Applies percentage and fixed coupons accurately without going below `₹0`.
   - Enforces free-shipping threshold (`₹999`) and computes GST accurately.
2. **Security & Validation (`src/lib/security/*`)**:
   - Magic-byte validator accepts valid JPEG/PNG/WebP headers and rejects disguised `.svg`/`.html`/`.exe` payloads.
   - XSS sanitizer strips `<script>`, `onerror=`, and `javascript:` URIs from frame captions and reviews.
   - Rate limiter returns `429` after exceeding configured window threshold (both LRU fallback and mocked Redis).
3. **Payment Verification**:
   - Valid HMAC-SHA256 signature succeeds and marks order `paid`.
   - Tampered `razorpay_signature` or `razorpay_order_id` fails with `400`/`403` and leaves order `pending`.

---

## 3. Running Tests

```bash
# Run all unit/integration tests
npm run test

# Typecheck
npx tsc --noEmit

# Production build check
npm run build
```

---

## 4. Pre-Release QA Checklist

- [ ] All 13 homepage sections render cleanly with zero broken images and zero console errors.
- [ ] Customizer rejects files > 10 MB and non-image files with spoofed extensions.
- [ ] Razorpay test checkout completes and updates order status in both Supabase and Firestore.
- [ ] Unauthenticated requests to `/api/admin/*` return `401`; non-admin authenticated requests return `403`.
- [ ] `GET /api/health` returns `200 OK`.
