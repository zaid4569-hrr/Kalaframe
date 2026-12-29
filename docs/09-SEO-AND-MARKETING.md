# 09 — SEO, Analytics & Marketing Integrations

## 1. Technical SEO (Next.js App Router)

### Metadata & Open Graph (`src/app/layout.tsx` & PDPs)
- Dynamic `generateMetadata()` on product and category pages outputting:
  - Unique `<title>` (`{Product Name} | KalaFrame`) and `<meta name="description">`.
  - Canonical URLs (`NEXT_PUBLIC_SITE_URL`).
  - Open Graph (`og:title`, `og:description`, `og:image`, `og:type: "product"`) and Twitter Cards for WhatsApp/Instagram link previews.

### Structured Data (JSON-LD)
- **Organization**: Brand name, logo, Indian support contact, social profiles.
- **Product**: `name`, `image`, `description`, `sku`, `offers` (`priceCurrency: "INR"`, `price`, `availability`), and `aggregateRating` from approved `reviews`.
- **BreadcrumbList**: Category -> Subcategory -> Product hierarchy.

### Crawlability & Performance
- `robots.txt` and dynamic `sitemap.xml` indexing active categories, products, and `blog_posts` while disallowing `/admin`, `/api`, `/account`, and `/checkout`.
- Core Web Vitals optimization: Next.js font optimization (`Space Grotesk`, `Inter`), explicit image dimensions, and edge caching for public catalog pages.

---

## 2. Analytics & Conversion Tracking

### Google Analytics 4 (`NEXT_PUBLIC_GA4_MEASUREMENT_ID`)
Standard e-commerce events dispatched on user actions:
- `view_item` (Product Detail Page)
- `add_to_cart` (with variant SKU & INR value)
- `begin_checkout` (checkout initiation)
- `purchase` (fired **only** after `/api/payments/verify` confirms payment, with `transaction_id`, `value`, `currency: "INR"`, `items`).

### Meta Pixel & Conversions API (`NEXT_PUBLIC_META_PIXEL_ID`)
- Client-side events: `PageView`, `ViewContent`, `AddToCart`, `InitiateCheckout`, `Purchase`.
- Optional server-side **Meta Conversions API (CAPI)** using `META_CONVERSIONS_API_TOKEN` for ad-blocker-resilient attribution with deduplicated `event_id`.

### UTM Attribution
- Root layout/client tracker captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` into session storage and attaches attribution metadata to `orders` and `newsletter_subscribers`.

---

## 3. Lifecycle Marketing Channels

- **Newsletter (`newsletter_subscribers`)**: Captures first-time visitors on the 12th homepage section with instant welcome coupon delivery.
- **Transactional Email (SMTP / Resend)**: Order confirmation, shipping dispatch with tracking link, and delivery confirmation.
- **WhatsApp Business Cloud API**: High-open-rate Indian order updates (Order Confirmed, Artwork Approved, Shipped via Delhivery/BlueDart) plus floating/footer WhatsApp support link.
