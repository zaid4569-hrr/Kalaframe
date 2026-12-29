"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useCart, useWishlist } from "@/components/cart/CartProvider";

const NAV_LINKS = [
  { label: "Shop All", href: "/shop" },
  { label: "Car Frames", href: "/shop?category=car-enthusiast-frames" },
  { label: "Photo Frames", href: "/shop?category=personalized-photo-frames" },
  { label: "Wall Art", href: "/shop?category=wall-art" },
  { label: "Custom Gifts", href: "/shop?category=custom-gifts" },
  { label: "Home Decor", href: "/shop?category=home-decor" },
];

export function Header() {
  const router = useRouter();
  const { itemCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#141413]/10 bg-[#FAF8F5]/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left: Mobile Menu + Brand */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden rounded-full p-2 text-[#141413] hover:bg-[#141413]/5 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#141413] bg-[#FAF8F5] transition-colors group-hover:border-[#B45309]">
                <span className="h-4 w-4 border border-[#B45309] rounded-[2px]" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold tracking-tight text-[#141413]">
                  KalaFrame
                </span>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[#5C5A55]">
                  Studio India
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#141413]/85"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="hover:text-[#B45309] transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Search, Account, Wishlist, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              className="rounded-full p-2.5 text-[#141413] hover:bg-[#141413]/5 transition-colors cursor-pointer"
            >
              <Search className="h-[19px] w-[19px]" />
            </button>

            <Link
              href="/account"
              aria-label="Account"
              className="rounded-full p-2.5 text-[#141413] hover:bg-[#141413]/5 transition-colors"
            >
              <User className="h-[19px] w-[19px]" />
            </Link>

            <Link
              href="/account?tab=wishlist"
              aria-label="Wishlist"
              className="relative hidden sm:inline-flex rounded-full p-2.5 text-[#141413] hover:bg-[#141413]/5 transition-colors"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B45309] px-1 text-[10px] font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-3.5 py-2 text-xs font-medium text-[#FAF8F5] hover:bg-[#2C2B29] transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B45309] px-1 text-[10px] font-semibold text-white">
                {itemCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearch}
            className="pb-4 pt-1 flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C5A55]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Porsche frames, teak photo frames, brass wall art..."
                autoFocus
                className="w-full rounded-full border border-[#141413]/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#5C5A55] focus:border-[#B45309] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#141413] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] hover:bg-[#2C2B29] cursor-pointer"
            >
              Search
            </button>
          </form>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#141413]/10 bg-[#FAF8F5] px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#141413] hover:bg-[#F2EFE9]"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#141413]/10 flex items-center gap-3 px-3">
            <Link
              href="/account?tab=wishlist"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-[#5C5A55] hover:text-[#141413]"
            >
              Wishlist
            </Link>
            <span className="text-[#141413]/20">•</span>
            <Link
              href="/customize"
              onClick={() => setMobileOpen(false)}
              className="text-sm font-medium text-[#B45309]"
            >
              Custom Studio
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
