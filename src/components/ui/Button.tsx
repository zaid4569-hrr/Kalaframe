import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "brass";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#141413] text-[#FAF8F5] hover:bg-[#2C2B29] focus-visible:ring-[#141413]",
      brass:
        "bg-[#B45309] text-white hover:bg-[#92400E] focus-visible:ring-[#B45309]",
      secondary:
        "bg-[#F2EFE9] text-[#141413] hover:bg-[#E6E0D4] focus-visible:ring-[#141413]",
      outline:
        "border border-[#141413]/20 bg-transparent text-[#141413] hover:border-[#141413] hover:bg-[#141413]/5 focus-visible:ring-[#141413]",
      ghost:
        "bg-transparent text-[#141413] hover:bg-[#141413]/5 focus-visible:ring-[#141413]",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-9 px-3.5 text-xs",
      md: "h-11 px-5 text-sm",
      lg: "h-12 px-7 text-base",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
