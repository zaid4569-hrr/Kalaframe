import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
}

export function Card({ className, hoverable = false, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#141413]/10 bg-white overflow-hidden",
        hoverable &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(20,20,19,0.14)] hover:border-[#141413]/20",
        className
      )}
      {...props}
    />
  );
}
