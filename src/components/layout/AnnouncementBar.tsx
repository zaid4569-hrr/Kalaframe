"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Truck, X } from "lucide-react";

export function AnnouncementBar() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  return (
    <div className="relative bg-[#141413] text-[#FAF8F5] text-xs sm:text-[13px] py-2.5 px-4">
      <div className="mx-auto max-w-7xl flex items-center justify-center gap-3 pr-6 text-center">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#FDE68A]">
          <Sparkles className="h-3.5 w-3.5 shrink-0" />
          Use code <strong className="tracking-wider">KALA10</strong> for 10% off
        </span>
        <span className="hidden sm:inline text-[#FAF8F5]/35">|</span>
        <span className="hidden sm:inline-flex items-center gap-1.5 text-[#FAF8F5]/90">
          <Truck className="h-3.5 w-3.5 shrink-0 text-[#FDE68A]" />
          Free Pan-India Shipping above ₹999
        </span>
        <span className="hidden md:inline text-[#FAF8F5]/35">|</span>
        <Link
          href="/customize"
          className="hidden md:inline underline underline-offset-4 hover:text-[#FDE68A] transition-colors"
        >
          Design Your Custom Frame →
        </Link>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#FAF8F5]/70 hover:text-white transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
