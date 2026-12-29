import Link from "next/link";
import { ArrowRight, Gift, Percent } from "lucide-react";

export function PromoBanners() {
  return (
    <section className="py-12 sm:py-16 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Promo 1: Gallery Wall Bundle */}
          <div className="relative overflow-hidden rounded-3xl bg-[#141413] p-8 sm:p-10 text-[#FAF8F5] flex flex-col justify-between min-h-[260px]">
            <div className="space-y-3 max-w-md">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B45309] px-3 py-1 text-xs font-semibold text-white">
                <Percent className="h-3.5 w-3.5" />
                Save 20% on 3+ Frames
              </span>
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold leading-tight">
                Build Your Garage or Living Room Gallery Wall
              </h3>
              <p className="text-sm text-[#FAF8F5]/75">
                Mix and match any 3 car enthusiast frames or archival prints.
                Discount applies automatically at checkout.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/shop?category=car-enthusiast-frames"
                className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#141413] hover:bg-[#FDE68A] transition-colors"
              >
                Build Your Trio <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Promo 2: Corporate & Wedding Gifting */}
          <div className="relative overflow-hidden rounded-3xl bg-[#EFE8DC] border border-[#141413]/10 p-8 sm:p-10 text-[#141413] flex flex-col justify-between min-h-[260px]">
            <div className="space-y-3 max-w-md">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#92400E] border border-[#B45309]/20">
                <Gift className="h-3.5 w-3.5" />
                Complimentary Gift Wrapping
              </span>
              <h3 className="font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold leading-tight">
                Personalized Wedding &amp; Anniversary Keepsakes
              </h3>
              <p className="text-sm text-[#5C5A55]">
                Every custom photo frame ships in a signature KalaFrame linen
                box with a wax-sealed message card.
              </p>
            </div>
            <div className="pt-6">
              <Link
                href="/customize"
                className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#B45309] transition-colors"
              >
                Personalize a Gift <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
