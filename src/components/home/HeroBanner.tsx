import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-[#FAF8F5] border-b border-[#141413]/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <Badge variant="brass">
              <Sparkles className="h-3 w-3" />
              Handcrafted in Jaipur &amp; Bengaluru
            </Badge>

            <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-tight text-[#141413] leading-[1.06]">
              Frames Built for{" "}
              <span className="text-[#B45309]">Memories</span> &amp;{" "}
              <span className="underline decoration-[#B45309]/40 underline-offset-8">
                Machines
              </span>
              .
            </h1>

            <p className="text-base sm:text-lg text-[#5C5A55] max-w-xl leading-relaxed">
              From museum-grade Porsche &amp; F1 collector prints to custom-engraved
              Indian teak photo frames. Upload your photo, preview in real time,
              and get breakage-free delivery anywhere in India.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#141413] px-7 py-3.5 text-sm font-semibold text-[#FAF8F5] hover:bg-[#2C2B29] transition-colors"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/customize"
                className="inline-flex items-center gap-2 rounded-full border border-[#141413]/20 bg-white px-7 py-3.5 text-sm font-semibold text-[#141413] hover:border-[#B45309] hover:text-[#B45309] transition-colors"
              >
                Customize a Frame
              </Link>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5C5A55]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#2D5A3C]" />
                Solid Seasoned Teak &amp; Brass
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#2D5A3C]" />
                310 GSM Archival Cotton Paper
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#2D5A3C]" />
                4.9★ Rated by 4,800+ Homes
              </span>
            </div>
          </div>

          {/* Right High-Craft Product Visual Collage */}
          <div className="lg:col-span-6">
            <div className="relative grid grid-cols-12 gap-4 items-center">
              <div className="col-span-7 relative aspect-[5/6] rounded-2xl overflow-hidden border border-[#141413]/10 bg-[#F2EFE9] shadow-[0_24px_48px_-16px_rgba(20,20,19,0.18)]">
                <Image
                  src="/images/products/porsche-911-gt3-frame.svg"
                  alt="Porsche 911 GT3 RS Collector Frame in Matte Charcoal Teak"
                  fill
                  priority
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover"
                />
                <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#141413]/90 backdrop-blur-sm px-3.5 py-2.5 text-[#FAF8F5] flex items-center justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#FDE68A]">
                      Car Collector Series
                    </p>
                    <p className="text-xs font-semibold">911 GT3 RS • ₹2,499</p>
                  </div>
                  <Link
                    href="/products/porsche-911-gt3-rs-collector-frame"
                    className="text-xs font-medium underline underline-offset-4 hover:text-[#FDE68A]"
                  >
                    View
                  </Link>
                </div>
              </div>

              <div className="col-span-5 space-y-4">
                <div className="relative aspect-[5/6] rounded-2xl overflow-hidden border border-[#141413]/10 bg-[#F2EFE9] shadow-lg">
                  <Image
                    src="/images/products/teak-arch-photo-frame.svg"
                    alt="Seasoned Indian Teak Arch Personalized Photo Frame"
                    fill
                    priority
                    sizes="(max-width: 1024px) 40vw, 20vw"
                    className="object-cover"
                  />
                </div>
                <div className="rounded-2xl border border-[#141413]/10 bg-white p-4 shadow-sm">
                  <p className="text-[11px] uppercase tracking-wider text-[#B45309] font-semibold">
                    Live Customizer
                  </p>
                  <p className="text-sm font-semibold text-[#141413] mt-0.5">
                    Upload photo &amp; preview frame in 30s
                  </p>
                  <Link
                    href="/customize"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#141413] hover:text-[#B45309]"
                  >
                    Open Studio <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
