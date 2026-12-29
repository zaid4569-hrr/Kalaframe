export interface HomeProduct {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  badge?: string;
  customizable?: boolean;
  frameMaterial: string;
}

export interface HomeCategory {
  slug: string;
  name: string;
  description: string;
  count: string;
  image: string;
}

export const FEATURED_CATEGORIES: HomeCategory[] = [
  {
    slug: "car-enthusiast-frames",
    name: "Car Enthusiast Frames",
    description: "Porsche, BMW M, F1 circuits & spec-sheet collector prints.",
    count: "28 Designs",
    image: "/images/products/porsche-911-gt3-frame.svg",
  },
  {
    slug: "personalized-photo-frames",
    name: "Personalized Photo Frames",
    description: "Upload your photo, choose teak or brass, engrave a date.",
    count: "18 Styles",
    image: "/images/products/teak-arch-photo-frame.svg",
  },
  {
    slug: "wall-art",
    name: "Wall Art",
    description: "Jaipur architectural arches, Bauhaus & minimalist prints.",
    count: "42 Prints",
    image: "/images/products/jaipur-arch-wall-art.svg",
  },
  {
    slug: "custom-gifts",
    name: "Custom Gifts",
    description: "Acrylic song plaques, wedding keepsakes & gift-boxed sets.",
    count: "15 Gifts",
    image: "/images/products/custom-spotify-acrylic-gift.svg",
  },
  {
    slug: "personalized-accessories",
    name: "Personalized Accessories",
    description: "Engraved brass desk stands, key trays & custom coasters.",
    count: "12 Pieces",
    image: "/images/products/brass-desk-frame-decor.svg",
  },
  {
    slug: "home-decor",
    name: "Home Decor",
    description: "Gallery wall sets, marble plinths & warm studio accents.",
    count: "24 Accents",
    image: "/images/products/bauhaus-terracotta-art.svg",
  },
];

export const BEST_SELLING_PRODUCTS: HomeProduct[] = [
  {
    id: "kf-bs-1",
    slug: "porsche-911-gt3-rs-collector-frame",
    title: "Porsche 911 GT3 RS Spec Frame",
    subtitle: "Stuttgart Archive • 12×18 in",
    category: "Car Enthusiast Frames",
    price: 2499,
    compareAtPrice: 3199,
    rating: 4.9,
    reviewCount: 184,
    image: "/images/products/porsche-911-gt3-frame.svg",
    badge: "Bestseller",
    frameMaterial: "Matte Charcoal Teak",
  },
  {
    id: "kf-bs-2",
    slug: "seasoned-teak-arch-photo-frame",
    title: "Seasoned Teak Arch Photo Frame",
    subtitle: "Custom Photo + Engraved Mat",
    category: "Personalized Photo Frames",
    price: 1899,
    compareAtPrice: 2399,
    rating: 4.9,
    reviewCount: 241,
    image: "/images/products/teak-arch-photo-frame.svg",
    badge: "Most Gifted",
    customizable: true,
    frameMaterial: "Solid Indian Teak",
  },
  {
    id: "kf-bs-3",
    slug: "monaco-gp-circuit-brass-frame",
    title: "Monaco GP Circuit Telemetry Frame",
    subtitle: "3.337 km Track • Brushed Brass",
    category: "Car Enthusiast Frames",
    price: 2699,
    compareAtPrice: 3299,
    rating: 4.8,
    reviewCount: 96,
    image: "/images/products/f1-monaco-circuit-frame.svg",
    badge: "Collector Pick",
    frameMaterial: "Brushed Brass",
  },
  {
    id: "kf-bs-4",
    slug: "custom-memory-song-acrylic-plaque",
    title: "Custom Song & Photo Acrylic Plaque",
    subtitle: "Teak Base • UV Archival Print",
    category: "Custom Gifts",
    price: 1299,
    compareAtPrice: 1699,
    rating: 4.9,
    reviewCount: 312,
    image: "/images/products/custom-spotify-acrylic-gift.svg",
    badge: "Top Rated",
    customizable: true,
    frameMaterial: "Crystal Acrylic + Teak",
  },
];

export const PERSONALIZED_COLLECTION: HomeProduct[] = [
  {
    id: "kf-pf-1",
    slug: "brushed-brass-floating-gallery-frame",
    title: "Brushed Brass Floating Frame",
    subtitle: "Upload Photo • Museum Acrylic",
    category: "Personalized Photo Frames",
    price: 2199,
    compareAtPrice: 2699,
    rating: 4.9,
    reviewCount: 128,
    image: "/images/products/brass-gallery-frame.svg",
    badge: "Customizable",
    customizable: true,
    frameMaterial: "Brushed Brass",
  },
  {
    id: "kf-pf-2",
    slug: "walnut-3-aperture-collage-frame",
    title: "3-Aperture Walnut Collage Frame",
    subtitle: "3 Photos • Acid-Free Cotton Mat",
    category: "Personalized Photo Frames",
    price: 2899,
    compareAtPrice: 3499,
    rating: 4.8,
    reviewCount: 89,
    image: "/images/products/walnut-collage-frame.svg",
    badge: "Family Favorite",
    customizable: true,
    frameMaterial: "Burma Walnut",
  },
  {
    id: "kf-pf-3",
    slug: "brass-marble-desk-photo-stand",
    title: "Brass & Marble Desk Photo Frame",
    subtitle: "5×7 Portrait • Hand-Polished Plinth",
    category: "Personalized Accessories",
    price: 1599,
    compareAtPrice: 1999,
    rating: 4.9,
    reviewCount: 74,
    image: "/images/products/brass-desk-frame-decor.svg",
    badge: "Desk Essential",
    customizable: true,
    frameMaterial: "Brass & Banswara Marble",
  },
];

export const NEW_ARRIVALS: HomeProduct[] = [
  {
    id: "kf-na-1",
    slug: "bmw-e30-m3-blueprint-walnut-frame",
    title: "BMW E30 M3 Blueprint Frame",
    subtitle: "1986 Homologation • Walnut",
    category: "Car Enthusiast Frames",
    price: 2399,
    rating: 5.0,
    reviewCount: 27,
    image: "/images/products/bmw-e30-m3-frame.svg",
    badge: "New Drop",
    frameMaterial: "Burma Walnut",
  },
  {
    id: "kf-na-2",
    slug: "jaipur-jharokha-arch-wall-art",
    title: "Jaipur Jharokha Arch Print",
    subtitle: "310 GSM Cotton Rag • White Oak",
    category: "Wall Art",
    price: 1999,
    rating: 4.9,
    reviewCount: 41,
    image: "/images/products/jaipur-arch-wall-art.svg",
    badge: "New Drop",
    frameMaterial: "Natural White Oak",
  },
  {
    id: "kf-na-3",
    slug: "bauhaus-terracotta-no-04-frame",
    title: "Bauhaus Terracotta No. 04",
    subtitle: "Archival Giclée • Matte Black",
    category: "Home Decor",
    price: 1799,
    rating: 4.8,
    reviewCount: 33,
    image: "/images/products/bauhaus-terracotta-art.svg",
    badge: "New Drop",
    frameMaterial: "Matte Charcoal",
  },
  {
    id: "kf-na-4",
    slug: "custom-couple-teak-arch-edition",
    title: "Custom Couple Arch Edition",
    subtitle: "Photo + Date Engraving • Teak",
    category: "Personalized Photo Frames",
    price: 2099,
    rating: 4.9,
    reviewCount: 52,
    image: "/images/products/teak-arch-photo-frame.svg",
    badge: "Just Launched",
    customizable: true,
    frameMaterial: "Solid Indian Teak",
  },
];
