# 10 — Admin Dashboard & Operations Portal

## 1. Access & Security
- **Route**: `/admin/*` (UI) backed by `/api/admin/*` (API).
- **Guard**: Every page and API route enforces `requireAdmin()` (`src/lib/security/auth-guard.ts`), verifying both a valid Supabase Auth session and an active `admin_roles` record.
- **Auditability**: Status changes on orders, inventory, and store settings record timestamps and actor metadata.

---

## 2. Core Modules

### A. Catalog & Variant Management
- Create, edit, and archive `products` and `product_variants` (sizes, frame finishes, INR pricing, `compare_at_price`, GST rate).
- Upload and reorder `product_images` in the `product-images` bucket.
- Toggle merchandising flags: `is_featured`, `is_bestseller`, `is_new_arrival`, `is_customizable`, `is_active`.

### B. Inventory Control
- View real-time `stock_quantity` and `reserved_quantity` per SKU.
- Low-stock alerts when `stock_quantity <= low_stock_threshold`.
- Manual stock restock adjustments with immediate sync to Firestore for live storefront availability.

### C. Order Fulfillment & Custom Print Queue
- Filter orders by `status` (`pending`, `confirmed`, `printing`, `framed`, `shipped`, `delivered`, `cancelled`) and `payment_status`.
- Download customer-uploaded high-res artwork from `custom-uploads` via short-lived signed URLs, along with `customization_snapshot` (crop coordinates, frame finish, engraving text).
- Add `shipping_updates` (courier name, AWB/tracking number, tracking URL), triggering customer email/WhatsApp notifications and Firestore real-time status updates.

### D. Coupons & Promotions
- Create percentage or fixed INR coupons with minimum order value, max discount cap, validity window (`starts_at`, `expires_at`), and global `usage_limit`.

### E. Review Moderation & Store Settings
- Approve or reject incoming customer `reviews` before they appear publicly on PDPs.
- Manage `banners` (homepage hero & promo strips) and `store_settings` (free shipping threshold, GST rates, support contact).
