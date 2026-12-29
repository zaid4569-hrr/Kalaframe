# 07 — Payment & Checkout Architecture

## 1. Design Principles
- **Currency**: Indian Rupee (`INR`), converted to **paise** (`amount * 100`) when communicating with Razorpay.
- **Zero Client Trust**: Totals, discounts, GST, and shipping fees are calculated exclusively on the server by `src/lib/pricing/calculator.ts`.
- **Idempotency**: Both client verification (`/api/payments/verify`) and server webhooks (`/api/webhooks/razorpay`) can safely execute for the same order without double-charging or double-decrementing stock.

---

## 2. Server-Side Pricing Calculator (`src/lib/pricing/calculator.ts`)

1. **Item Subtotal**: Looks up each `variant_id` from `product_variants` in PostgreSQL; computes `unit_price * quantity`.
2. **Coupon Discount**:
   - Checks `coupons` table (`is_active`, `starts_at <= now() <= expires_at`, `used_count < usage_limit`, `subtotal >= min_order_amount`).
   - Applies `percentage` (capped at `max_discount_amount`) or `fixed` discount, never exceeding `subtotal`.
3. **Shipping Calculation**:
   - Reads free-shipping threshold from `store_settings` (default: free shipping on orders `>= ₹999`; flat `₹99` below threshold).
4. **GST / Tax Calculation**:
   - Computes GST per product/store setting (standard 12% or 18% inclusive/exclusive breakdown recorded in `orders.tax_amount`).
5. **Final Payable Amount**: `total_amount = subtotal - discount_amount + shipping_amount + tax_amount` (if tax-exclusive) or tax-inclusive breakdown.

---

## 3. End-to-End Checkout Sequence

```
Customer                Next.js API                  Supabase DB              Razorpay
   │                         │                            │                       │
   │── POST /checkout/create─>│                            │                       │
   │                         │── Fetch cart & variants ──>│                       │
   │                         │── Run calculator.ts        │                       │
   │                         │── Insert pending order ───>│                       │
   │                         │── Create Razorpay Order ───┼──────────────────────>│
   │<─ order_id, rzp_order ──│<───────────────────────────┼───────────────────────│
   │                         │                            │                       │
   │── Complete UPI/Card ────┼────────────────────────────┼──────────────────────>│
   │<─ payment_id, signature─┼────────────────────────────┼───────────────────────│
   │                         │                            │                       │
   │── POST /payments/verify─>│                            │                       │
   │                         │── Verify HMAC-SHA256       │                       │
   │                         │── Mark paid & decr. stock─>│                       │
   │                         │── Sync status to Firestore │                       │
   │<─ 200 Order Confirmed ──│                            │                       │
   │                         │                            │                       │
   │                         │<── POST /webhooks/razorpay ┼───────────────────────│
   │                         │    (Idempotent fallback)   │                       │
```

---

## 4. Signature & Webhook Verification

### Client Callback Verification
```ts
expectedSignature = HMAC_SHA256(
  `${razorpay_order_id}|${razorpay_payment_id}`,
  process.env.RAZORPAY_KEY_SECRET
)
```
Compared using `crypto.timingSafeEqual` to prevent timing side-channel attacks.

### Webhook Verification (`/api/webhooks/razorpay`)
1. Read raw request body as text (`await req.text()`).
2. Verify `x-razorpay-signature` header using `HMAC_SHA256(rawBody, process.env.RAZORPAY_WEBHOOK_SECRET)`.
3. Handle events:
   - `payment.captured`: If order is still `pending`, mark `paid`, record `payments` row, decrement `inventory`, and sync to Firestore.
   - `payment.failed`: Mark payment attempt `failed` and log reason.
   - `refund.processed`: Update `orders.payment_status` to `refunded`.
