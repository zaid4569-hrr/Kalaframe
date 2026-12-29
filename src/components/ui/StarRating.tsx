import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StarRatingProps {
  rating: number;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}

export function StarRating({
  rating,
  count,
  size = "sm",
  className,
}: StarRatingProps) {
  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = rating >= star - 0.25;
          return (
            <Star
              key={star}
              className={cn(
                iconSize,
                filled
                  ? "fill-[#B45309] text-[#B45309]"
                  : "fill-transparent text-[#141413]/25"
              )}
            />
          );
        })}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-[#5C5A55]">({count})</span>
      )}
    </div>
  );
}
