# 01 — Design System & Storefront UX

## 1. Brand Identity: KalaFrame
**KalaFrame** is a contemporary Indian craft-meets-modern-living brand specializing in personalized photo frames, automotive/car enthusiast wall frames, curated wall art, custom photo gifts, personalized accessories, and home decor.

The visual language balances **warm artisanal minimalism** with **high-conversion e-commerce clarity**:
- Uncluttered whitespace so custom photography and automotive artwork stand out.
- Tactile, warm neutral surfaces instead of sterile `#FFFFFF` backgrounds.
- Burnished brass/terracotta accents evoking gallery framing, teakwood, and handcrafted Indian decor.

---

## 2. Color Palette & Design Tokens

Defined in `src/app/globals.css` and Tailwind configuration:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| **Background Primary** | `#FAF8F5` | Warm ivory canvas across storefront sections |
| **Surface / Card** | `#FFFFFF` / `#F3EFEA` | Product cards, modal sheets, subtle section alternation |
| **Ink Primary** | `#141413` | Deep charcoal headings, primary body copy, high-contrast CTAs |
| **Ink Secondary** | `#57534E` | Warm stone muted captions, metadata, breadcrumbs |
| **Accent Primary** | `#B45309` | Burnished brass/terracotta badges, active states, highlights |
| **Accent Hover** | `#92400E` | Darker amber/brass hover states |
| **Border Subtle** | `#E7E2DA` | Hairline dividers, card outlines, input borders |
| **Success** | `#15803D` | Verified purchase badges, in-stock indicators, payment success |
| **Error / Alert** | `#B91C1C` | Form validation errors, out-of-stock, destructive actions |

---

## 3. Typography

- **Display & Headings**: `Space Grotesk` (geometric, architectural feel suitable for frames & automotive art). Weights: `500`, `600`, `700`.
- **Body & UI**: `Inter` (high legibility at small sizes for pricing in `₹`, specs, and checkout forms). Weights: `400`, `500`, `600`.
- **Numeric Formatting**: `tabular-nums` applied to all INR prices (`₹1,499`), cart totals, and countdown/quantity counters to prevent layout shift.

---

## 4. Layout & Spacing Grid

- **Container Max Width**: `1280px` (`max-w-7xl`) with responsive horizontal padding (`px-4 sm:px-6 lg:px-8`).
- **Section Rhythm**: `py-12 md:py-20` vertical spacing between major homepage bands.
- **Border Radius**: `rounded-xl` (`12px`) for cards and product containers; `rounded-lg` (`8px`) for buttons and inputs; `rounded-full` for pill badges and announcement tags.
- **Elevation**: Flat borders (`1px solid #E7E2DA`) by default, transitioning to subtle warm shadow (`shadow-md`) on hover.

---

## 5. 13-Section Homepage Architecture

The homepage (`src/app/page.tsx`) follows a proven D2C conversion funnel:

1. **Announcement Bar** (`AnnouncementBar`): Free pan-India shipping threshold (e.g., orders above ₹999), festive/launch promo codes.
2. **Sticky Header** (`Header`): Brand wordmark, category navigation, live search bar, account menu, wishlist counter, and slide-over cart drawer trigger.
3. **Hero Banner**: Full-bleed split showcase featuring custom gallery & car-enthusiast frame SVG/visuals, value proposition, and primary **Shop Now** / **Customize Yours** CTAs.
4. **Featured Categories**: 6-card visual grid covering *Car Enthusiast Frames*, *Personalized Photo Frames*, *Wall Art*, *Custom Gifts*, *Personalized Accessories*, and *Home Decor*.
5. **Best-Selling Products**: Curated 4–8 product grid with quick-add, wishlist toggle, rating stars, and INR pricing.
6. **Personalized Photo Frame Collection**: Dedicated spotlight on custom upload frames with live personalization callout.
7. **New Arrivals**: Latest automotive & minimalist drops with `New` badge indicators.
8. **Special Offers & Promo Banners**: Bundle deals (e.g., Gallery Wall Sets, Couple Gift Combos) with one-click coupon copy.
9. **Why Choose Us**: 4 trust pillars (Museum-Grade Acrylic & Teakwood, Pan-India Insured Delivery, 48-Hour Dispatch, 100% Satisfaction Guarantee).
10. **Customer Reviews / Testimonials**: Verified buyer cards with star ratings, city, and product purchased.
11. **Instagram / Social Gallery**: Community-styled customer wall setups (`@kalaframe.in`).
12. **Newsletter Subscription**: Email capture integrated with `/api/newsletter` for first-order discount codes.
13. **Complete Footer** (`Footer`): Quick links, policies (Privacy, Terms, Refund/Shipping), GST/contact info, social links, and direct WhatsApp support link.

---

## 6. Accessibility & Responsive Standards

- **WCAG AA Contrast**: `#141413` on `#FAF8F5` exceeds `15:1` contrast ratio; `#B45309` is paired with `#FFFFFF` text on solid badges/buttons.
- **Keyboard Navigation**: Focus-visible rings (`focus-visible:ring-2 focus-visible:ring-[#B45309]`) on all interactive controls.
- **Zero Broken Images**: All catalog items render crisp local SVG/image assets in `public/images/products/` with explicit aspect ratios (`aspect-[4/5]` or `aspect-square`) to eliminate Cumulative Layout Shift (CLS).
