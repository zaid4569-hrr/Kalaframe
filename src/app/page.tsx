import { HeroBanner } from "@/components/home/HeroBanner";
import { FeaturedCategories } from "@/components/home/FeaturedCategories";
import { ProductShowcaseSection } from "@/components/home/ProductShowcaseSection";
import { PromoBanners } from "@/components/home/PromoBanners";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { SocialGallery } from "@/components/home/SocialGallery";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import {
  BEST_SELLING_PRODUCTS,
  NEW_ARRIVALS,
  PERSONALIZED_COLLECTION,
} from "@/components/home/home-data";

export default function HomePage() {
  return (
    <>
      {/* Sections 1 & 2 (AnnouncementBar & Header) are rendered in RootLayout */}

      {/* Section 3: Hero Banner */}
      <HeroBanner />

      {/* Section 4: Featured Categories */}
      <FeaturedCategories />

      {/* Section 5: Best-Selling Products */}
      <ProductShowcaseSection
        eyebrow="Most Loved"
        title="Best-Selling Frames & Prints"
        description="Collector favorites crafted in solid teak, walnut, and brushed brass."
        ctaLabel="View All Bestsellers"
        ctaHref="/shop?sort=bestselling"
        products={BEST_SELLING_PRODUCTS}
        columns={4}
        tone="muted"
      />

      {/* Section 6: Personalized Photo Frame Collection */}
      <ProductShowcaseSection
        eyebrow="Custom Studio"
        title="Personalized Photo Frame Collection"
        description="Upload your photo, select your frame moulding, and add custom mat engraving."
        ctaLabel="Open Customizer"
        ctaHref="/customize"
        products={PERSONALIZED_COLLECTION}
        columns={3}
        tone="cream"
      />

      {/* Section 7: New Arrivals */}
      <ProductShowcaseSection
        eyebrow="Fresh From The Workshop"
        title="New Arrivals"
        description="Limited-edition automotive blueprints, Jaipur arches, and Bauhaus prints."
        ctaLabel="Shop New Drops"
        ctaHref="/shop?sort=newest"
        products={NEW_ARRIVALS}
        columns={4}
        tone="muted"
      />

      {/* Section 8: Special Offers & Promo Banners */}
      <PromoBanners />

      {/* Section 9: Why Choose Us */}
      <WhyChooseUs />

      {/* Section 10: Customer Reviews & Testimonials */}
      <TestimonialsSection />

      {/* Section 11: Instagram / Social Gallery */}
      <SocialGallery />

      {/* Section 12: Newsletter Subscription */}
      <NewsletterSection />

      {/* Section 13 (Footer) is rendered in RootLayout */}
    </>
  );
}
