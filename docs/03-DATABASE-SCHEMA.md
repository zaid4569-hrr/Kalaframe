# 03 — Database Schema & Data Model

## 1. Overview
KalaFrame uses **Supabase PostgreSQL** as its primary relational database. The schema comprises **22 normalized tables** defined in `supabase/migrations/001_initial_schema.sql`, secured by Row-Level Security in `002_rls_policies.sql`, and populated with Indian startup seed data in `003_seed_data.sql`.

All monetary values are stored in **INR** (numeric/integer paise or decimal `NUMERIC(10,2)` as defined in the migration) with explicit `CHECK` constraints preventing negative prices, negative stock, or invalid quantities.

---

## 2. Entity-Relationship Overview

```
auth.users (Supabase Auth)
   ├──< profiles (1:1)
   ├──< addresses (1:N)
   ├──< admin_roles (1:1)
   ├──< carts (1:N) ──< cart_items >── product_variants >── products >── categories
   │                        │                                  │
   │                        └──< product_customizations        ├──< product_images
   │                                                           ├──< inventory (1:1)
   ├──< wishlists (M:N with products)                          └──< reviews
   └──< orders (1:N)
          ├──< order_items >── product_variants / product_customizations
          ├──< payments (1:N)
          └──< shipping_updates (1:N)
```

---

## 3. Table Catalog (22 Tables)

### Identity & Access
1. **`profiles`**: Extends `auth.users` with `full_name`, `phone`, `avatar_url`, `created_at`, `updated_at`.
2. **`addresses`**: Customer shipping/billing addresses (`line1`, `line2`, `city`, `state`, `pincode`, `country`, `is_default`).
3. **`admin_roles`**: RBAC table mapping `user_id` to `role` (`super_admin`, `operations`, `catalog_manager`, `support`) and `is_active`.

### Catalog & Merchandising
4. **`categories`**: Hierarchical or flat product categories (`slug`, `name`, `description`, `image_url`, `sort_order`, `is_active`).
5. **`products`**: Core product records (`category_id`, `slug`, `name`, `short_description`, `description`, `base_price`, `compare_at_price`, `is_customizable`, `is_featured`, `is_bestseller`, `is_new_arrival`, `is_active`, `gst_rate`).
6. **`product_variants`**: Size/finish/color SKUs (`product_id`, `sku`, `title`, `size`, `frame_finish`, `price`, `compare_at_price`, `weight_grams`, `is_active`).
7. **`product_images`**: Ordered gallery images (`product_id`, `url`, `alt_text`, `sort_order`, `is_primary`).
8. **`inventory`**: Stock tracking per variant (`variant_id`, `stock_quantity`, `reserved_quantity`, `low_stock_threshold`, `updated_at`).
9. **`banners`**: Homepage hero & promotional banners (`title`, `subtitle`, `image_url`, `cta_text`, `cta_url`, `placement`, `is_active`).

### Personalization & Cart
10. **`product_customizations`**: Stores user-uploaded photo path, crop/zoom JSON, frame finish, mat border, and custom engraving/caption text.
11. **`carts`**: Active shopping carts (`user_id` or `session_id`, `coupon_code`, `expires_at`).
12. **`cart_items`**: Line items (`cart_id`, `product_id`, `variant_id`, `customization_id`, `quantity`).
13. **`wishlists`**: Saved products per authenticated user (`user_id`, `product_id`).

### Orders, Payments & Fulfillment
14. **`orders`**: Immutable order snapshots (`order_number`, `user_id`, `status`, `payment_status`, `subtotal`, `discount_amount`, `tax_amount`, `shipping_amount`, `total_amount`, `coupon_code`, `shipping_address_snapshot`).
15. **`order_items`**: Snapshot of purchased items (`order_id`, `product_id`, `variant_id`, `customization_snapshot`, `title`, `sku`, `unit_price`, `quantity`, `line_total`).
16. **`payments`**: Razorpay transaction ledger (`order_id`, `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`, `amount`, `currency`, `status`, `method`, `raw_payload`).
17. **`shipping_updates`**: Fulfillment & courier tracking timeline (`order_id`, `status`, `courier_name`, `tracking_number`, `tracking_url`, `notes`, `created_at`).
18. **`coupons`**: Discount rules (`code`, `discount_type` [`percentage` | `fixed`], `discount_value`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `used_count`, `starts_at`, `expires_at`, `is_active`).

### Engagement & Operations
19. **`reviews`**: Product ratings & customer testimonials (`product_id`, `user_id`, `rating` 1–5, `title`, `comment`, `is_verified_purchase`, `is_approved`).
20. **`blog_posts`**: SEO/content marketing articles (`slug`, `title`, `excerpt`, `content`, `cover_image`, `author`, `is_published`, `published_at`).
21. **`newsletter_subscribers`**: Email opt-ins (`email`, `source`, `is_active`, `subscribed_at`).
22. **`store_settings`**: Key-value store configuration (`key`, `value` JSONB, `updated_at`) for shipping thresholds, GST defaults, and maintenance flags.

---

## 4. Constraints, Triggers & Indexes

- **Automatic `updated_at` Triggers**: Attached to mutable tables (`profiles`, `products`, `inventory`, `carts`, `orders`, `store_settings`) so timestamps are always server-maintained.
- **Data Integrity Constraints**:
  - `UNIQUE` on `products.slug`, `product_variants.sku`, `orders.order_number`, `coupons.code`, `newsletter_subscribers.email`.
  - `CHECK (quantity > 0)` on `cart_items` and `order_items`.
  - `CHECK (rating BETWEEN 1 AND 5)` on `reviews`.
  - `CHECK (stock_quantity >= 0)` on `inventory`.
- **Performance Indexes**:
  - B-tree indexes on `products(category_id, is_active)`, `orders(user_id, created_at DESC)`, `order_items(order_id)`, `payments(razorpay_order_id)`, and `reviews(product_id, is_approved)`.

---

## 5. Row-Level Security (RLS) Summary

All 22 tables have RLS enabled (`ALTER TABLE ... ENABLE ROW LEVEL SECURITY`):
- **Public Read**: `categories`, `products`, `product_variants`, `product_images`, `banners`, `blog_posts`, approved `reviews` (active records only).
- **Owner-Only**: `profiles`, `addresses`, `wishlists`, `carts`, `cart_items`, `product_customizations`, `orders`, `order_items`, `shipping_updates` — scoped to `auth.uid() = user_id`.
- **Admin / Service Role**: `admin_roles`, `store_settings`, `payments` mutations, `inventory` updates, and `coupons` management require verified `admin_roles` membership or server-side `SUPABASE_SERVICE_ROLE_KEY`.
- **Storage Buckets**:
  - `product-images`: Public read, admin-only write.
  - `custom-uploads`: Authenticated/owner upload with strict MIME & size limits; private read via signed URLs or service role for print fulfillment.
