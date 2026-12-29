import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { HomeProduct } from "./home-data";

interface ProductShowcaseSectionProps {
  eyebrow: string;
  title: string;
  description?: string;
  ctaLabel: string;
  ctaHref: string;
  products: HomeProduct[];
  columns?: 3 | 4;
  tone?: "cream" | "muted";
}

export function ProductShowcaseSection({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref,
  products,
  columns = 4,
  tone = "cream",
}: ProductShowcaseSectionProps) {
  const bgClass = tone === "muted" ? "bg-[#F2EFE9]/70" : "bg-[#FAF8F5]";
  const gridCols =
    columns === 3
      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section className={`py-16 sm:py-20 ${bgClass}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B45309]">
              {eyebrow}
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
              {title}
            </h2>
            {description && (
              <p className="mt-2 text-sm text-[#5C5A55]">{description}</p>
            )}
          </div>
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#141413] hover:text-[#B45309] transition-colors shrink-0"
          >
            {ctaLabel} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className={`grid ${gridCols} gap-6`}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
