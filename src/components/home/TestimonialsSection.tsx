import { BadgeCheck } from "lucide-react";
import { StarRating } from "@/components/ui/StarRating";

const REVIEWS = [
  {
    name: "Rohan Malhotra",
    city: "Gurugram",
    product: "Porsche 911 GT3 RS Spec Frame",
    rating: 5,
    quote:
      "The matte charcoal teak finish and crisp blueprint typography transformed my study. Packaging was rock solid—zero scratches.",
  },
  {
    name: "Ananya Iyer",
    city: "Bengaluru",
    product: "Seasoned Teak Arch Photo Frame",
    rating: 5,
    quote:
      "Gifted this with our Udaipur wedding photo engraved on the mat. The wood grain feels like an heirloom piece, not a generic print.",
  },
  {
    name: "Vikramaditya Rao",
    city: "Mumbai",
    product: "Monaco GP Circuit Telemetry Frame",
    rating: 5,
    quote:
      "Bought the Monaco and E30 M3 frames for my garage lounge. The brushed brass bevel catches the warm spotlights beautifully.",
  },
];

export function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
              Verified Collectors
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
              Loved Across India
            </h2>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#141413]">
            <StarRating rating={4.9} size="md" />
            <span>4.9 / 5 from 1,420+ verified reviews</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {REVIEWS.map((review) => (
            <div
              key={review.name}
              className="rounded-2xl border border-[#141413]/10 bg-white p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <StarRating rating={review.rating} />
                <p className="text-sm text-[#141413]/90 leading-relaxed">
                  &ldquo;{review.quote}&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-[#141413]/8 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#141413] flex items-center gap-1.5">
                    {review.name}
                    <BadgeCheck className="h-4 w-4 text-[#2D5A3C]" />
                  </p>
                  <p className="text-xs text-[#5C5A55]">
                    {review.city} • {review.product}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
