import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FEATURED_CATEGORIES } from "./home-data";

export function FeaturedCategories() {
  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
              Curated Collections
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141413] hover:text-[#B45309] transition-colors"
          >
            Explore All Categories <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURED_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/shop?category=${category.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-[#141413]/10 bg-white p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#B45309]/40 hover:shadow-[0_12px_28px_-12px_rgba(20,20,19,0.14)]"
            >
              <div className="relative h-24 w-20 shrink-0 rounded-xl bg-[#F2EFE9] overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#B45309]">
                  {category.count}
                </span>
                <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#141413] group-hover:text-[#B45309] transition-colors truncate">
                  {category.name}
                </h3>
                <p className="mt-1 text-xs text-[#5C5A55] line-clamp-2">
                  {category.description}
                </p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#5C5A55] group-hover:text-[#B45309] transition-colors" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
