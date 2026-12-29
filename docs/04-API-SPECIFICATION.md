# 04 — API Specification

## 1. Conventions
- **Base Path**: `/api`
- **Content-Type**: `application/json` (except `/api/uploads/*` which accepts `multipart/form-data`)
- **Validation**: Every request body and query parameter is validated with **Zod** (`src/lib/security/validation.ts`). Unknown fields are stripped.
- **Rate Limiting**: Enforced on all `/api/*` routes in `src/middleware.ts` and route-specific limiters in `src/lib/security/rate-limit.ts`.
- **Standard Error Shape**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable summary",
    "details": {}
  }
}
```

---

## 2. Endpoint Reference

### Health & System
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns service liveness, timestamp, and dependency readiness (for Nginx/Vercel/uptime monitors). |

### Catalog & Content
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | List active products with category, search, sort, and pagination filters. |
| `GET` | `/api/products/[slug]` | Public | Fetch single product with variants, images, inventory status, and approved reviews. |
| `GET` | `/api/categories` | Public | List active product categories. |
| `POST` | `/api/reviews` | User | Submit a product review (1–5 rating, sanitized text; verified purchase checked server-side). |
| `POST` | `/api/newsletter` | Public | Subscribe email to newsletter (rate-limited, Zod email validation). |

### Customizer & File Uploads
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/uploads/custom-image` | Public/User | Upload photo for custom frame. Validates size (<= 10 MB), MIME, and **magic bytes** (JPEG/PNG/WebP). Returns storage path & signed preview URL. |
| `POST` | `/api/customizations` | Public/User | Save frame finish, size, border, crop JSON, and sanitized caption text. |

### Cart & Coupons
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | User/Session | Fetch active cart with server-computed line totals. |
| `POST` | `/api/cart/items` | User/Session | Add item/variant + optional `customization_id` to cart. |
| `PATCH` | `/api/cart/items/[id]` | User/Session | Update item quantity (checked against `inventory`). |
| `DELETE` | `/api/cart/items/[id]` | User/Session | Remove item from cart. |
| `POST` | `/api/coupons/validate` | User/Session | Validate coupon code against subtotal, expiry, and usage limits. |

### Checkout & Payments (Razorpay)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/checkout/create-order` | User | Computes authoritative INR subtotal, discount, GST, and shipping via `calculator.ts`; creates pending `orders` row and Razorpay Order. |
| `POST` | `/api/payments/verify` | User | Verifies `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature` (HMAC-SHA256); marks order paid, decrements inventory, syncs Firestore. |
| `POST` | `/api/webhooks/razorpay` | Razorpay HMAC | Idempotent webhook handler for `payment.captured`, `payment.failed`, `refund.processed`. Verifies `x-razorpay-signature` over raw body. |

### Customer Account
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/account/orders` | User | List authenticated user's orders and shipping updates. |
| `GET/POST` | `/api/account/addresses` | User | List or add customer shipping addresses. |
| `GET/POST/DELETE` | `/api/account/wishlist` | User | Manage saved wishlist products. |

### Admin Operations (`requireAdmin`)
All `/api/admin/*` endpoints verify both a valid Supabase session **and** an active row in `admin_roles`.
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET/POST/PATCH/DELETE` | `/api/admin/products` | Admin | Manage products, variants, prices, and stock. |
| `GET/PATCH` | `/api/admin/orders` | Admin | List orders, update fulfillment status, add courier tracking numbers. |
| `GET/POST/PATCH` | `/api/admin/coupons` | Admin | Create, toggle, and audit promotional coupons. |
| `GET/PATCH` | `/api/admin/reviews` | Admin | Approve or reject customer reviews. |
| `GET/PATCH` | `/api/admin/settings` | Admin | Update store settings (shipping threshold, GST config). |

---

## 3. HTTP Status Codes

| Code | Meaning |
| :--- | :--- |
| `200` / `201` | Success / Resource created |
| `400` | Malformed JSON or failed Zod schema validation |
| `401` | Missing or expired Supabase Auth session |
| `403` | Authenticated user lacks `admin_roles` permission or failed CSRF origin check |
| `404` | Resource not found or inactive |
| `409` | Conflict (e.g., insufficient inventory, duplicate SKU) |
| `413` | Uploaded image exceeds maximum allowed size |
| `415` | Unsupported media type (failed magic-byte check) |
| `429` | Rate limit exceeded (`Retry-After` header included) |
| `500` | Unhandled server error (details redacted in production) |
