# 06 — Customizer Engine

## 1. Purpose
The KalaFrame Customizer Engine powers interactive personalization for **Personalized Photo Frames**, **Car Enthusiast Frames** (custom vehicle photo + spec/plate caption), and **Custom Photo Gifts**. It gives shoppers a real-time visual preview before adding to cart while enforcing strict upload security and print-ready metadata persistence.

---

## 2. Supported Personalization Parameters

| Parameter | Options / Constraints |
| :--- | :--- |
| **Frame Finish** | Matte Black, Natural Teakwood, Burnished Brass, Gallery White |
| **Size / Aspect Ratio** | `6x8 in`, `8x10 in`, `12x16 in`, `16x24 in` (mapped to `product_variants`) |
| **Matting / Border** | None (Full Bleed), 1-inch Warm Ivory Mat, 2-inch Museum Mat |
| **Orientation** | Portrait (`vertical`), Landscape (`horizontal`), Square |
| **Custom Photo** | `JPEG`, `PNG`, or `WebP` up to `10 MB`; minimum recommended `1200px` on shortest edge |
| **Engraving / Caption** | Up to `80` characters (sanitized plain text, e.g. car model, chassis/year, or gift message) |
| **Crop & Zoom State** | `{ x, y, zoom, rotation }` JSON persisted for print production |

---

## 3. Client-Side Preview Pipeline

1. **Image Selection**: User drops or selects a photo; browser creates an object URL (`URL.createObjectURL`) for zero-latency preview.
2. **Interactive Frame Stage**:
   - Renders the selected frame finish border, inner mat padding (`#FAF8F5`), and optional subtle glass glare overlay.
   - Supports pan/zoom/rotate controls and live caption typography preview below the mat.
3. **Resolution Warning**: If `naturalWidth < 1000` or `naturalHeight < 1000` for large (`12x16` / `16x24`) frames, UI displays a non-blocking print-quality advisory.

---

## 4. Server-Side Upload & Persistence Flow

1. **Upload (`POST /api/uploads/custom-image`)**:
   - Rate-limited (`10 req/min/IP`).
   - Validates `Content-Length` (`<= 10 MB`).
   - Reads binary buffer and verifies **magic bytes** via `src/lib/security/sanitize.ts`:
     - JPEG: `FF D8 FF`
     - PNG: `89 50 4E 47 0D 0A 1A 0A`
     - WebP: `RIFF....WEBP`
   - Generates a safe UUID storage key (`custom-uploads/{userId|guest}/{uuid}.{ext}`).
   - Uploads to private Supabase Storage bucket `custom-uploads`.
2. **Save Customization (`POST /api/customizations`)**:
   - Validates crop JSON, variant ID, and caption via Zod (`src/lib/security/validation.ts`).
   - Sanitizes caption text (strips HTML/scripts).
   - Inserts row into `product_customizations` and returns `customization_id` to attach to `cart_items`.
3. **Order Snapshot**:
   - At checkout, `product_customizations` is snapshotted into `order_items.customization_snapshot` so later edits to a cart or product never alter a placed print order.
