import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { StarRating } from "@/components/ui/StarRating";
import { formatINR } from "@/lib/utils";
import type { HomeProduct } from "./home-data";

interface ProductCardProps {
  product: HomeProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) *
            100
        )
      : null;

  return (
    <Card hoverable className="group flex flex-col bg-white">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[5/6] bg-[#F2EFE9] overflow-hidden"
      >
        <Image
          src={product.image}
          alt={product.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.badge && (
            <Badge variant={product.customizable ? "brass" : "dark"}>
              {product.customizable && <Sparkles className="h-3 w-3" />}
              {product.badge}
            </Badge>
          )}
          {discountPct && (
            <Badge variant="sage">Save {discountPct}%</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#5C5A55]">
            <span>{product.category}</span>
            <span>{product.frameMaterial}</span>
          </div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#141413] group-hover:text-[#B45309] transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>
          <p className="text-xs text-[#5C5A55] line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        <div className="pt-1 space-y-2.5">
          <StarRating rating={product.rating} count={product.reviewCount} />
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#141413]/8">
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-[#141413]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice && (
                <span className="text-xs text-[#5C5A55] line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>
            <Link
              href={
                product.customizable
                  ? `/customize?product=${product.slug}`
                  : `/products/${product.slug}`
              }
              className="rounded-full bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#B45309] transition-colors"
            >
              {product.customizable ? "Customize" : "View"}
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
