-- ============================================================================
-- KalaFrame E-Commerce Platform — Indian Startup Seed Data
-- Migration: 003_seed_data.sql
-- ============================================================================

-- ============================================================================
-- 1. Categories (6 core categories)
-- ============================================================================
INSERT INTO public.categories (id, name, slug, description, image_url, sort_order, is_featured, is_active, seo_title, seo_description)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'Car Enthusiast Frames',
    'car-enthusiast-frames',
    'Precision-mounted scale diecast & blueprint wall frames celebrating iconic JDM, European, and Indian automotive legends.',
    '/images/products/cat-car-frames.svg',
    1,
    TRUE,
    TRUE,
    'Car Enthusiast Wall Frames | KalaFrame India',
    'Shop 3D diecast car frames and automotive blueprint wall art crafted in India.'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'Personalized Photo Frames',
    'personalized-photo-frames',
    'Archival museum-grade photo prints framed in sustainably sourced Indian teakwood, matte aluminum, and brass.',
    '/images/products/cat-photo-frames.svg',
    2,
    TRUE,
    TRUE,
    'Personalized Photo Frames Online India | KalaFrame',
    'Upload your photo, preview live mat & frame styles, and order custom museum-grade frames.'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'Wall Art',
    'wall-art',
    'Curated minimalist typography, Indian architectural line art, and botanical giclee prints for modern homes.',
    '/images/products/cat-wall-art.svg',
    3,
    TRUE,
    TRUE,
    'Minimalist Wall Art & Framed Prints | KalaFrame',
    'Elevate your living space with contemporary Indian wall art and gallery-wrapped prints.'
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    'Custom Photo Gifts',
    'custom-photo-gifts',
    'Thoughtful milestone gifts — Spotify-style song plaques, star maps, collage frames, and engraved keepsakes.',
    '/images/products/cat-custom-gifts.svg',
    4,
    TRUE,
    TRUE,
    'Custom Photo Gifts & Anniversary Frames | KalaFrame',
    'Create personalized photo gifts for weddings, anniversaries, and birthdays across India.'
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    'Personalized Accessories',
    'personalized-accessories',
    'Desk photo blocks, engraved brass keychains, magnetic fridge frames, and leather-bound mini albums.',
    '/images/products/cat-accessories.svg',
    5,
    TRUE,
    TRUE,
    'Personalized Desk & Photo Accessories | KalaFrame',
    'Compact personalized photo accessories and workspace keepsakes.'
  ),
  (
    '10000000-0000-0000-0000-000000000006',
    'Home Decor',
    'home-decor',
    'Gallery wall sets, floating teakwood ledges, and sculptural tabletop frames designed for warm Indian interiors.',
    '/images/products/cat-home-decor.svg',
    6,
    TRUE,
    TRUE,
    'Modern Home Decor & Gallery Wall Sets | KalaFrame',
    'Curated gallery wall frame sets and teakwood tabletop decor.'
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 2. Products (12+ realistic products with INR pricing)
-- ============================================================================
INSERT INTO public.products (
  id, category_id, name, slug, short_description, description,
  base_price, compare_at_price, gst_rate, is_customizable, customization_config,
  is_bestseller, is_new_arrival, is_featured, is_active, tags, specifications
)
VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001',
    'Porsche 911 GT3 RS 3D Shadowbox Frame',
    'porsche-911-gt3-rs-shadowbox-frame',
    '1:32 diecast Porsche 911 GT3 RS mounted over a technical spec blueprint in a deep matte-black shadowbox.',
    'Hand-assembled in our Bengaluru studio, this collector-grade shadowbox pairs an authentic 1:32 scale diecast Porsche 911 GT3 RS with archival 310gsm cotton-rag spec sheet art and anti-glare acrylic.',
    2999.00, 3699.00, 12.00, TRUE,
    '{"allowCustomText": true, "customTextLabel": "Chassis / Owner Nameplate", "maxTextLength": 32}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['porsche', 'gt3', 'car-frame', 'shadowbox', 'bestseller'],
    '{"glass": "2mm Anti-Glare Acrylic", "backing": "Acid-free MDF", "mount": "Ready to hang & desk stand"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000001',
    'Nissan Skyline GT-R R34 Blueprint Frame',
    'nissan-skyline-gtr-r34-blueprint-frame',
    'Iconic JDM R34 Skyline technical elevation print in anodized matte aluminum frame.',
    'A tribute to Godzilla. Printed with pigment inks rated for 100+ years of fade resistance, framed in precision-mitered anodized aluminum with museum matboard.',
    1899.00, 2399.00, 12.00, TRUE,
    '{"allowCustomText": true, "customTextLabel": "Custom Plate Number", "maxTextLength": 16}'::jsonb,
    TRUE, TRUE, TRUE, TRUE,
    ARRAY['jdm', 'skyline', 'r34', 'blueprint', 'car-frame'],
    '{"paper": "310gsm Hahnemuhle Photo Rag", "frame": "Anodized Aluminum", "finish": "Matte"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000001',
    'Custom My-Ride Car Photo & Spec Frame',
    'custom-my-ride-car-photo-spec-frame',
    'Upload a photo of your own car or bike and we turn it into a studio-grade framed spec poster.',
    'Send us your favorite shot of your car or motorcycle. Our designers remove distracting backgrounds, add your vehicle specs, and print it on archival matte stock.',
    2199.00, 2799.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": true, "customTextLabel": "Vehicle Model & Year", "maxTextLength": 40}'::jsonb,
    FALSE, TRUE, TRUE, TRUE,
    ARRAY['custom-car', 'personalized', 'gift-for-him'],
    '{"paper": "260gsm Archival Matte", "retouching": "Included free"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    '10000000-0000-0000-0000-000000000002',
    'Nilambur Teakwood Custom Photo Frame',
    'nilambur-teakwood-custom-photo-frame',
    'Solid seasoned Indian teakwood frame with 2mm museum matboard and your uploaded high-res photo print.',
    'Crafted from sustainably sourced Nilambur teakwood with hand-rubbed beeswax finish. Includes archival giclee printing of your uploaded photograph.',
    1499.00, 1899.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": true, "allowMatColor": true, "matColors": ["Warm Ivory", "Charcoal", "Off-White", "No Mat"]}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['teakwood', 'personalized', 'photo-frame', 'bestseller'],
    '{"wood": "Solid Nilambur Teak", "matboard": "1.5mm Acid-Free", "glazing": "Shatterproof Acrylic"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    '10000000-0000-0000-0000-000000000002',
    'Brushed Brass Gallery Mat Frame',
    'brushed-brass-gallery-mat-frame',
    'Slim brushed-brass aluminum profile with wide archival white mat for timeless portraits.',
    'Inspired by contemporary Mumbai and Delhi art galleries, the warm champagne-brass profile adds understated luxury to wedding and family portraits.',
    1699.00, 2199.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": true, "allowMatColor": true}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['brass', 'portrait', 'wedding-frame', 'bestseller'],
    '{"profile": "12mm Brushed Brass Aluminum", "glazing": "UV-Filtered Acrylic"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000006',
    '10000000-0000-0000-0000-000000000002',
    'Floating Acrylic Glass Photo Block',
    'floating-acrylic-glass-photo-block',
    '20mm crystal-clear diamond-polished acrylic block with magnetic back for effortless photo swaps.',
    'A freestanding tabletop statement piece. Optical-grade cast acrylic refracts ambient light around your favorite memory.',
    1199.00, 1499.00, 18.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": false}'::jsonb,
    FALSE, TRUE, FALSE, TRUE,
    ARRAY['acrylic', 'desk-frame', 'tabletop'],
    '{"thickness": "20mm Cast Acrylic", "mount": "Freestanding Magnetic"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000007',
    '10000000-0000-0000-0000-000000000003',
    'Jaipur Hawa Mahal Architectural Line Art',
    'jaipur-hawa-mahal-architectural-line-art',
    'Minimalist terracotta & charcoal fine-line illustration of Jaipur heritage architecture.',
    'Designed in-house by Indian illustrators, celebrating the geometry of Hawa Mahal on warm textured cotton paper.',
    1299.00, 1699.00, 12.00, FALSE,
    '{}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['jaipur', 'wall-art', 'indian-heritage', 'minimalist'],
    '{"paper": "300gsm Textured Cotton", "ink": "Archival Pigment"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000008',
    '10000000-0000-0000-0000-000000000003',
    'Monstera & Terracotta Bauhaus Triptych',
    'monstera-terracotta-bauhaus-triptych',
    'Set of 3 coordinated minimalist botanical & geometric framed prints for living rooms.',
    'Pre-curated 3-piece wall art set with matching hanging templates so you can style a balanced living room wall in 15 minutes.',
    3499.00, 4299.00, 12.00, FALSE,
    '{}'::jsonb,
    FALSE, TRUE, TRUE, TRUE,
    ARRAY['triptych', 'wall-art', 'living-room', 'set-of-3'],
    '{"pieces": "3 Framed Prints", "template": "Kraft Paper Hanging Guide Included"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000009',
    '10000000-0000-0000-0000-000000000004',
    'Custom Night Sky Star Map Frame',
    'custom-night-sky-star-map-frame',
    'Exact astronomical alignment of the stars on your special date and city in India or worldwide.',
    'Celebrate a wedding, first meeting, or birth date with a scientifically accurate star map rendered in warm gold and charcoal.',
    1599.00, 1999.00, 12.00, TRUE,
    '{"allowImageUpload": false, "allowCustomText": true, "customTextLabel": "Date, City & Dedication", "maxTextLength": 80}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['star-map', 'anniversary', 'wedding-gift', 'custom-gift'],
    '{"paper": "310gsm Matte Rag", "foil": "Metallic Gold Ink"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000010',
    '10000000-0000-0000-0000-000000000004',
    'Spotify Song Plaque & Photo Frame',
    'spotify-song-plaque-photo-frame',
    'Your favorite photo paired with a scannable Spotify wave code and custom song title in a teakwood frame.',
    'A modern romantic keepsake. Upload your photo, enter the track and artist, and we generate a crisp scannable Spotify code.',
    1099.00, 1399.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": true, "customTextLabel": "Song Title & Artist", "maxTextLength": 50}'::jsonb,
    FALSE, TRUE, FALSE, TRUE,
    ARRAY['spotify-frame', 'couple-gift', 'birthday-gift'],
    '{"glazing": "Clear Cast Acrylic", "print": "UV Direct + Photo Rag"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000011',
    '10000000-0000-0000-0000-000000000005',
    'Walnut Desk Photo Block & Brass Clip',
    'walnut-desk-photo-block-brass-clip',
    'Hand-finished walnut wood base with solid brass alligator clip and 3 archival mini prints.',
    'Warm up your work-from-home desk with a compact walnut block and three 4x6" archival prints of your choice.',
    799.00, 999.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": false}'::jsonb,
    FALSE, TRUE, FALSE, TRUE,
    ARRAY['desk-decor', 'walnut', 'accessories', 'affordable-gift'],
    '{"wood": "Seasoned Walnut", "clip": "Solid Brushed Brass"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000012',
    '10000000-0000-0000-0000-000000000005',
    'Engraved Brass & Leather Photo Keychain',
    'engraved-brass-leather-photo-keychain',
    'Full-grain tan leather fob with hidden mini photo locket and laser-engraved initials.',
    'Carry a loved one or your car keys in style with vegetable-tanned leather and solid brass hardware.',
    599.00, 799.00, 18.00, TRUE,
    '{"allowImageUpload": true, "allowCustomText": true, "customTextLabel": "Monogram Initials (max 4)", "maxTextLength": 4}'::jsonb,
    FALSE, FALSE, FALSE, TRUE,
    ARRAY['keychain', 'leather', 'accessories', 'monogram'],
    '{"leather": "Full-Grain Vegetable Tanned", "hardware": "Solid Brass"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000013',
    '10000000-0000-0000-0000-000000000006',
    '5-Piece Minimalist Gallery Wall Set',
    'five-piece-minimalist-gallery-wall-set',
    'Curated 5-frame gallery wall bundle in matte black or natural teak with custom photo printing.',
    'Transform an empty hallway or sofa backdrop effortlessly. Includes two 12x16", two 8x10", and one 16x20" frame with hanging template.',
    4499.00, 5499.00, 12.00, TRUE,
    '{"allowImageUpload": true, "allowMatColor": true}'::jsonb,
    TRUE, FALSE, TRUE, TRUE,
    ARRAY['gallery-wall', 'home-decor', 'bundle', 'bestseller'],
    '{"frames": "5 Frames Included", "sizes": "1x 16x20, 2x 12x16, 2x 8x10"}'::jsonb
  ),
  (
    '20000000-0000-0000-0000-000000000014',
    '10000000-0000-0000-0000-000000000006',
    'Floating Teakwood Picture Ledge (36 inch)',
    'floating-teakwood-picture-ledge-36',
    'Handcrafted solid teak picture ledge with concealed wall brackets for effortless frame layering.',
    'Swap and layer frames without drilling new holes. Holds up to 12 kg with concealed heavy-duty steel brackets.',
    1999.00, 2499.00, 12.00, FALSE,
    '{}'::jsonb,
    FALSE, TRUE, FALSE, TRUE,
    ARRAY['picture-ledge', 'teakwood', 'home-decor', 'shelf'],
    '{"length": "36 inches (91 cm)", "load_capacity": "12 kg"}'::jsonb
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 3. Product Variants & Inventory
-- ============================================================================
INSERT INTO public.product_variants (
  id, product_id, sku, title, size, frame_material, frame_color, finish,
  price, compare_at_price, weight_grams, dimensions_cm, is_default, is_active
)
VALUES
  -- Product 1: Porsche 911 GT3 RS
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'KF-CAR-GT3-A4-BLK', 'A4 (8x12") / Matte Black', 'A4 (8x12")', 'Anodized Aluminum', 'Matte Black', 'Matte', 2999.00, 3699.00, 1200, '32x24x5 cm', TRUE, TRUE),
  ('30000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001', 'KF-CAR-GT3-A3-BLK', 'A3 (12x16") / Matte Black', 'A3 (12x16")', 'Anodized Aluminum', 'Matte Black', 'Matte', 3799.00, 4499.00, 1800, '42x32x5 cm', FALSE, TRUE),

  -- Product 2: Skyline R34
  ('30000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000002', 'KF-CAR-R34-A4-BLK', 'A4 / Matte Black Aluminum', 'A4 (8x12")', 'Aluminum', 'Matte Black', 'Matte', 1899.00, 2399.00, 750, '32x24x2 cm', TRUE, TRUE),
  ('30000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000002', 'KF-CAR-R34-A3-BLK', 'A3 / Matte Black Aluminum', 'A3 (12x16")', 'Aluminum', 'Matte Black', 'Matte', 2499.00, 2999.00, 1150, '42x32x2 cm', FALSE, TRUE),

  -- Product 3: Custom My-Ride
  ('30000000-0000-0000-0000-000000000005', '20000000-0000-0000-0000-000000000003', 'KF-CAR-MYRIDE-12X16', '12x16" / Matte Black', '12x16"', 'Aluminum', 'Matte Black', 'Matte', 2199.00, 2799.00, 1100, '42x32x2 cm', TRUE, TRUE),

  -- Product 4: Nilambur Teakwood
  ('30000000-0000-0000-0000-000000000006', '20000000-0000-0000-0000-000000000004', 'KF-PF-TEAK-8X10', '8x10" / Natural Teak', '8x10"', 'Nilambur Teakwood', 'Natural Teak', 'Beeswax Satin', 1499.00, 1899.00, 800, '27x22x2.5 cm', TRUE, TRUE),
  ('30000000-0000-0000-0000-000000000007', '20000000-0000-0000-0000-000000000004', 'KF-PF-TEAK-12X16', '12x16" / Natural Teak', '12x16"', 'Nilambur Teakwood', 'Natural Teak', 'Beeswax Satin', 2099.00, 2599.00, 1300, '42x32x2.5 cm', FALSE, TRUE),
  ('30000000-0000-0000-0000-000000000008', '20000000-0000-0000-0000-000000000004', 'KF-PF-TEAK-16X20', '16x20" / Natural Teak', '16x20"', 'Nilambur Teakwood', 'Natural Teak', 'Beeswax Satin', 2899.00, 3499.00, 1950, '53x43x2.5 cm', FALSE, TRUE),

  -- Product 5: Brushed Brass Gallery Mat Frame
  ('30000000-0000-0000-0000-000000000009', '20000000-0000-0000-0000-000000000005', 'KF-PF-BRASS-8X10', '8x10" / Brushed Brass', '8x10"', 'Aluminum', 'Brushed Brass', 'Brushed Metallic', 1699.00, 2199.00, 720, '27x22x2 cm', TRUE, TRUE),
  ('30000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000005', 'KF-PF-BRASS-12X16', '12x16" / Brushed Brass', '12x16"', 'Aluminum', 'Brushed Brass', 'Brushed Metallic', 2299.00, 2899.00, 1200, '42x32x2 cm', FALSE, TRUE),

  -- Product 6: Floating Acrylic Block
  ('30000000-0000-0000-0000-000000000011', '20000000-0000-0000-0000-000000000006', 'KF-PF-ACRYL-5X7', '5x7" / Clear Cast Acrylic', '5x7"', 'Cast Acrylic', 'Crystal Clear', 'Diamond Polished', 1199.00, 1499.00, 650, '18x13x2 cm', TRUE, TRUE),

  -- Product 7: Jaipur Hawa Mahal
  ('30000000-0000-0000-0000-000000000012', '20000000-0000-0000-0000-000000000007', 'KF-WA-JAIPUR-12X16-TEAK', '12x16" / Natural Teak', '12x16"', 'Teakwood', 'Natural Teak', 'Matte', 1299.00, 1699.00, 1100, '42x32x2 cm', TRUE, TRUE),

  -- Product 8: Monstera Triptych
  ('30000000-0000-0000-0000-000000000013', '20000000-0000-0000-0000-000000000008', 'KF-WA-TRIPTYCH-3X12X16', 'Set of 3 (12x16" each) / Walnut', '3 x 12x16"', 'Walnut Wood', 'Warm Walnut', 'Satin', 3499.00, 4299.00, 3200, '42x32x2 cm (x3)', TRUE, TRUE),

  -- Product 9: Star Map
  ('30000000-0000-0000-0000-000000000014', '20000000-0000-0000-0000-000000000009', 'KF-CG-STARMAP-12X16', '12x16" / Matte Black', '12x16"', 'Aluminum', 'Matte Black', 'Matte', 1599.00, 1999.00, 1050, '42x32x2 cm', TRUE, TRUE),

  -- Product 10: Spotify Plaque
  ('30000000-0000-0000-0000-000000000015', '20000000-0000-0000-0000-000000000010', 'KF-CG-SPOTIFY-8X10', '8x10" / Natural Teak', '8x10"', 'Teakwood', 'Natural Teak', 'Satin', 1099.00, 1399.00, 700, '27x22x2 cm', TRUE, TRUE),

  -- Product 11: Walnut Desk Block
  ('30000000-0000-0000-0000-000000000016', '20000000-0000-0000-0000-000000000011', 'KF-ACC-DESKBLK-STD', 'Standard / Walnut & Brass', '4x6" Prints', 'Walnut & Brass', 'Dark Walnut', 'Oil Rubbed', 799.00, 999.00, 420, '12x5x4 cm', TRUE, TRUE),

  -- Product 12: Brass & Leather Keychain
  ('30000000-0000-0000-0000-000000000017', '20000000-0000-0000-0000-000000000012', 'KF-ACC-KEYCHAIN-TAN', 'Standard / Tan Leather', 'Compact', 'Leather & Brass', 'Tan', 'Natural', 599.00, 799.00, 90, '8x4x1 cm', TRUE, TRUE),

  -- Product 13: 5-Piece Gallery Wall Set
  ('30000000-0000-0000-0000-000000000018', '20000000-0000-0000-0000-000000000013', 'KF-HD-GAL5-BLK', '5-Piece Set / Matte Black', 'Mixed (8x10 to 16x20)', 'Aluminum', 'Matte Black', 'Matte', 4499.00, 5499.00, 5200, 'Assorted', TRUE, TRUE),
  ('30000000-0000-0000-0000-000000000019', '20000000-0000-0000-0000-000000000013', 'KF-HD-GAL5-TEAK', '5-Piece Set / Natural Teak', 'Mixed (8x10 to 16x20)', 'Teakwood', 'Natural Teak', 'Satin', 4999.00, 5999.00, 5800, 'Assorted', FALSE, TRUE),

  -- Product 14: Floating Teakwood Ledge
  ('30000000-0000-0000-0000-000000000020', '20000000-0000-0000-0000-000000000014', 'KF-HD-LEDGE-36-TEAK', '36 inch / Natural Teak', '36 inch', 'Nilambur Teakwood', 'Natural Teak', 'Beeswax Satin', 1999.00, 2499.00, 2100, '91x12x5 cm', TRUE, TRUE)
ON CONFLICT (sku) DO NOTHING;

-- Inventory for all 20 variants
INSERT INTO public.inventory (variant_id, quantity_available, quantity_reserved, low_stock_threshold, warehouse_location)
SELECT id, 35, 0, 5, 'BLR-HUB-01'
FROM public.product_variants
ON CONFLICT (variant_id) DO NOTHING;

-- ============================================================================
-- 4. Product Images
-- ============================================================================
INSERT INTO public.product_images (product_id, url, alt_text, sort_order, is_primary)
VALUES
  ('20000000-0000-0000-0000-000000000001', '/images/products/porsche-gt3-frame.svg', 'Porsche 911 GT3 RS 3D Shadowbox Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000002', '/images/products/skyline-r34-frame.svg', 'Nissan Skyline GT-R R34 Blueprint Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000003', '/images/products/custom-car-frame.svg', 'Custom My-Ride Car Photo Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000004', '/images/products/teakwood-photo-frame.svg', 'Nilambur Teakwood Custom Photo Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000005', '/images/products/brass-gallery-frame.svg', 'Brushed Brass Gallery Mat Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000006', '/images/products/acrylic-photo-block.svg', 'Floating Acrylic Glass Photo Block', 1, TRUE),
  ('20000000-0000-0000-0000-000000000007', '/images/products/jaipur-line-art.svg', 'Jaipur Hawa Mahal Architectural Line Art', 1, TRUE),
  ('20000000-0000-0000-0000-000000000008', '/images/products/bauhaus-triptych.svg', 'Monstera & Terracotta Bauhaus Triptych', 1, TRUE),
  ('20000000-0000-0000-0000-000000000009', '/images/products/star-map-frame.svg', 'Custom Night Sky Star Map Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000010', '/images/products/spotify-song-frame.svg', 'Spotify Song Plaque & Photo Frame', 1, TRUE),
  ('20000000-0000-0000-0000-000000000011', '/images/products/walnut-desk-block.svg', 'Walnut Desk Photo Block & Brass Clip', 1, TRUE),
  ('20000000-0000-0000-0000-000000000012', '/images/products/leather-brass-keychain.svg', 'Engraved Brass & Leather Photo Keychain', 1, TRUE),
  ('20000000-0000-0000-0000-000000000013', '/images/products/gallery-wall-set.svg', '5-Piece Minimalist Gallery Wall Set', 1, TRUE),
  ('20000000-0000-0000-0000-000000000014', '/images/products/teak-picture-ledge.svg', 'Floating Teakwood Picture Ledge', 1, TRUE)
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. Coupons
-- ============================================================================
INSERT INTO public.coupons (
  code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, per_user_limit, is_active
)
VALUES
  ('WELCOME10', 'Flat 10% off on your first KalaFrame order', 'percentage', 10.00, 999.00, 500.00, NULL, 1, TRUE),
  ('FIRSTFRAME', 'Flat ₹200 off on orders above ₹1,499', 'fixed', 200.00, 1499.00, 200.00, NULL, 1, TRUE),
  ('CARLOVER15', '15% off on Car Enthusiast Frames', 'percentage', 15.00, 1800.00, 750.00, 500, 2, TRUE),
  ('FESTIVE20', 'Festive special: 20% off orders above ₹3,999', 'percentage', 20.00, 3999.00, 1200.00, 1000, 2, TRUE)
ON CONFLICT (code) DO NOTHING;

-- ============================================================================
-- 6. Reviews (triggers auto-update avg_rating & review_count on products)
-- ============================================================================
INSERT INTO public.reviews (
  product_id, reviewer_name, reviewer_city, rating, title, comment, is_verified_purchase, is_approved
)
VALUES
  (
    '20000000-0000-0000-0000-000000000001',
    'Rohan Deshmukh', 'Pune', 5,
    'Centerpiece of my home office!',
    'The diecast GT3 RS finish and the matte black shadowbox feel like a museum piece. Packaging survived transit to Pune without a scratch.',
    TRUE, TRUE
  ),
  (
    '20000000-0000-0000-0000-000000000001',
    'Aarav Mehta', 'Mumbai', 5,
    'Gifted to my brother — huge hit',
    'Custom chassis nameplate came out super crisp. Worth every rupee.',
    TRUE, TRUE
  ),
  (
    '20000000-0000-0000-0000-000000000004',
    'Ananya Iyer', 'Bengaluru', 5,
    'Real Nilambur teak, gorgeous grain',
    'Uploaded our Coorg trip photo and the archival print quality blew me away. The warm ivory mat elevates the whole frame.',
    TRUE, TRUE
  ),
  (
    '20000000-0000-0000-0000-000000000005',
    'Vikramaditya Singh', 'New Delhi', 5,
    'Gallery-grade brass finish',
    'Ordered two 12x16 brushed brass frames for our living room. Zero glare from the acrylic and super easy to hang.',
    TRUE, TRUE
  ),
  (
    '20000000-0000-0000-0000-000000000009',
    'Meera Nair', 'Hyderabad', 5,
    'Best anniversary gift',
    'The night sky star map for our wedding date in Udaipur looks stunning in gold ink.',
    TRUE, TRUE
  ),
  (
    '20000000-0000-0000-0000-000000000013',
    'Kabir Malhotra', 'Gurugram', 4,
    'Easy 15-minute gallery wall',
    'The kraft paper hanging template saved us so much guesswork. Looks super clean above our sofa.',
    TRUE, TRUE
  )
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 7. Banners
-- ============================================================================
INSERT INTO public.banners (title, subtitle, badge_text, cta_label, cta_href, placement, sort_order, is_active)
VALUES
  (
    'Frames Crafted for Memories & Machines',
    'Museum-grade archival prints, seasoned Nilambur teakwood, and 3D diecast collector frames — handcrafted in Bengaluru.',
    'HANDCRAFTED IN INDIA',
    'Explore Collection',
    '/shop',
    'hero',
    1,
    TRUE
  ),
  (
    'Free Pan-India Shipping Above ₹999 • Use Code WELCOME10 for 10% Off',
    NULL,
    'LIMITED OFFER',
    'Shop Now',
    '/shop',
    'announcement',
    1,
    TRUE
  )
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 8. Blog Posts
-- ============================================================================
INSERT INTO public.blog_posts (
  title, slug, excerpt, content, author_name, tags, is_published, published_at, seo_title, seo_description
)
VALUES
  (
    'How to Build a Minimalist Gallery Wall in an Indian Home',
    'how-to-build-minimalist-gallery-wall-indian-home',
    'A practical guide to spacing, mat proportions, and mixing Nilambur teakwood with matte black frames.',
    'A great gallery wall starts with consistent 5cm spacing and a balanced eye-level anchor at 145cm from the floor. Pair warm Nilambur teakwood with acid-free ivory mats to keep Indian living rooms airy and uncluttered.',
    'KalaFrame Studio',
    ARRAY['gallery-wall', 'interior-design', 'framing-guide'],
    TRUE,
    NOW() - INTERVAL '14 days',
    'How to Build a Minimalist Gallery Wall | KalaFrame Journal',
    'Step-by-step guide to planning and hanging a gallery wall in Indian homes.'
  ),
  (
    'Why Archival Cotton-Rag Paper Matters for Your Photos',
    'why-archival-cotton-rag-paper-matters',
    'Ordinary lab prints fade in 5 years under Indian sunlight. Here is how pigment inks and 310gsm cotton rag preserve memories for a century.',
    'High humidity and UV exposure can quickly yellow standard photo paper. At KalaFrame, every custom upload is printed with archival pigment inks on acid-free cotton rag behind UV-filtered acrylic.',
    'KalaFrame Studio',
    ARRAY['archival-printing', 'photo-care'],
    TRUE,
    NOW() - INTERVAL '7 days',
    'Archival Printing Guide | KalaFrame Journal',
    'Learn why museum-grade cotton rag paper and pigment inks last 100+ years.'
  )
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- 9. Store Settings
-- ============================================================================
INSERT INTO public.store_settings (key, value, description, is_public)
VALUES
  ('brand', '{"name": "KalaFrame", "tagline": "Archival Framing & Collector Art", "country": "India", "currency": "INR", "currencySymbol": "₹"}'::jsonb, 'Core brand identity', TRUE),
  ('shipping', '{"freeShippingThreshold": 999, "flatRate": 79, "expressRate": 199, "estimatedDispatchDays": "2-3 business days"}'::jsonb, 'Shipping rules in INR', TRUE),
  ('tax', '{"gstIncluded": true, "defaultGstRate": 12}'::jsonb, 'GST tax configuration', TRUE),
  ('contact', '{"email": "hello@kalaframe.in", "phone": "+91 80 4123 7890", "whatsapp": "+919845012345", "studioAddress": "Indiranagar 100ft Road, Bengaluru 560038"}'::jsonb, 'Public support & studio contact', TRUE)
ON CONFLICT (key) DO NOTHING;
