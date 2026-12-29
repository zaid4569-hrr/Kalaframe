import type { BlogPostRow } from '@/types/database';
import { FALLBACK_BLOG_POSTS } from '@/data/catalog-fallback';

export const EDITORIAL_BLOG_POSTS: BlogPostRow[] = [
  ...FALLBACK_BLOG_POSTS,
  {
    id: '90000000-0000-0000-0000-000000000002',
    title: 'Choosing Between Museum Acrylic and Tempered Glass for Custom Frames',
    slug: 'museum-acrylic-vs-tempered-glass-custom-frames',
    excerpt:
      'Why 99% UV-filtering museum acrylic is safer for Indian courier transit and keeps high-contrast car prints glare-free.',
    content:
      'When ordering custom photo frames online in India, glazing matters just as much as the wood moulding. Museum-grade cast acrylic weighs half as much as glass, resists shattering during pan-India transit, and blocks 99% of UV rays that otherwise fade pigment inks in sunlit apartments.\n\nFor dark automotive photography or black-and-white architectural prints, anti-reflective matte acrylic eliminates harsh window reflections while preserving deep blacks.',
    cover_image_url: null,
    author_name: 'KalaFrame Workshop',
    tags: ['materials', 'museum-acrylic', 'care-guide'],
    is_published: true,
    published_at: '2026-12-10T10:00:00.000Z',
    seo_title: 'Museum Acrylic vs Glass for Photo Frames | KalaFrame India',
    seo_description:
      'Learn why shatterproof UV-filtering museum acrylic outperforms ordinary glass for custom framed prints.',
    created_at: '2026-12-10T10:00:00.000Z',
    updated_at: '2026-12-10T10:00:00.000Z',
  },
  {
    id: '90000000-0000-0000-0000-000000000003',
    title: '5 Iconic Diecast & Blueprint Wall Ideas for Petrolhead Garages',
    slug: 'diecast-blueprint-wall-ideas-petrolhead-garages',
    excerpt:
      'From 1:18 Porsche GT3 RS shadowboxes to JDM specification blueprints, here is how collectors style their study or garage.',
    content:
      'Automotive enthusiasts rarely settle for generic posters. Pairing a 3D shadowbox diecast mount with a brushed-brass specification plaque turns a study wall or garage bay into a personal paddock.\n\nStart with an anchor 16x20 frame in Carbon Fiber or Matte Black, flank it with two 8x10 track-map blueprints, and keep warm 3000K spotlighting aimed at a 30-degree angle to highlight metallic paint flakes without glare.',
    cover_image_url: null,
    author_name: 'Arjun Menon, Curator',
    tags: ['car-enthusiast', 'garage-decor', 'collector-guide'],
    is_published: true,
    published_at: '2026-12-05T10:00:00.000Z',
    seo_title: 'Car Enthusiast Wall Art & Diecast Frame Ideas | KalaFrame',
    seo_description:
      'Style your study or garage with 3D diecast car frames and motorsport blueprint wall art.',
    created_at: '2026-12-05T10:00:00.000Z',
    updated_at: '2026-12-05T10:00:00.000Z',
  },
];

export interface FaqItem {
  category: 'Custom Framing' | 'Shipping & Packaging' | 'Payments & GST' | 'Returns & Refunds';
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: 'Custom Framing',
    question: 'What photo resolution should I upload in the Custom Frame Studio?',
    answer:
      'We recommend uploading JPEG, PNG, or WebP photos at least 1500px on the shortest side for 8x10 and 12x16 frames, and 2400px+ for 16x20 or larger prints. Our studio prints at 300 DPI using archival pigment inks.',
  },
  {
    category: 'Custom Framing',
    question: 'Are your wooden frames made from real Indian teakwood?',
    answer:
      'Yes. Our Smoked Walnut and Natural Teak profiles are milled from seasoned, kiln-dried Nilambur teakwood with finger-jointed corners and brass spline reinforcement.',
  },
  {
    category: 'Custom Framing',
    question: 'Can I preview my crop, mat board, and engraving before ordering?',
    answer:
      'Yes! Our interactive Frame Customizer lets you pan, zoom, rotate, toggle acid-free mat boards, switch frame finishes, and inspect a live preview before adding to cart.',
  },
  {
    category: 'Shipping & Packaging',
    question: 'Do you offer free shipping across India?',
    answer:
      'Yes, orders above ₹999 qualify for free pan-India insured shipping. Orders under ₹999 carry a flat ₹79 standard shipping fee, or ₹199 for express air dispatch.',
  },
  {
    category: 'Shipping & Packaging',
    question: 'How are frames packed to prevent transit damage?',
    answer:
      'Every frame is wrapped in acid-free butter paper, secured with 4 high-density foam corner guards, cushioned in double-wall corrugated boxes, and covered by our 100% Breakage-Free Delivery Guarantee.',
  },
  {
    category: 'Payments & GST',
    question: 'What payment methods do you accept?',
    answer:
      'We accept UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Netbanking, and Wallets via Razorpay, as well as Cash on Delivery (COD) across serviceable Indian pin codes.',
  },
  {
    category: 'Payments & GST',
    question: 'Are prices inclusive of GST, and can I get a GST invoice?',
    answer:
      'All displayed prices include applicable Indian GST (12% on wooden/custom frames). A GST-compliant tax invoice is emailed automatically once your order is confirmed.',
  },
  {
    category: 'Returns & Refunds',
    question: 'What happens if my frame arrives damaged?',
    answer:
      'Share an unboxing photo or short video within 48 hours of delivery via WhatsApp or hello@kalaframe.in, and we will dispatch a free replacement within 48 hours at zero extra cost.',
  },
];
