import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "brass" | "dark" | "sage" | "outline";
}

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    default: "bg-[#F2EFE9] text-[#141413]",
    brass: "bg-[#FEF3C7] text-[#92400E] border border-[#B45309]/20",
    dark: "bg-[#141413] text-[#FAF8F5]",
    sage: "bg-[#E7F3EC] text-[#2D5A3C]",
    outline: "border border-[#141413]/20 text-[#141413] bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
