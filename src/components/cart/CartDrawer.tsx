"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "./CartProvider";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    itemCount,
    coupon,
    pricing,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    couponLoading,
    couponError,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");

  if (!isDrawerOpen) return null;

  async function handleCouponSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    if (res.ok) setCouponInput("");
  }

  const freeThreshold = 999;
  const amountRemaining = pricing?.amountToFreeShippingInr ?? freeThreshold;
  const progressPct = pricing
    ? Math.min(100, Math.round(((freeThreshold - amountRemaining) / freeThreshold) * 100))
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#141413]/45 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F5] shadow-2xl border-l border-[#141413]/10">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#141413]/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#141413]" />
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
              Your Cart
            </h2>
            <span className="rounded-full bg-[#141413] px-2 py-0.5 text-xs font-semibold text-[#FAF8F5]">
              {itemCount}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="rounded-full p-2 text-[#5C5A55] hover:bg-[#141413]/5 hover:text-[#141413] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="border-b border-[#141413]/10 bg-[#F2EFE9]/70 px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#141413]">
              <Truck className="h-4 w-4 text-[#B45309] shrink-0" />
              {pricing?.freeShippingUnlocked ? (
                <span className="text-[#2D5A3C] font-semibold">
                  Free pan-India shipping unlocked!
                </span>
              ) : (
                <span>
                  Add <strong className="text-[#B45309]">{formatINR(amountRemaining)}</strong>{" "}
                  more for FREE pan-India shipping
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#141413]/10">
              <div
                className="h-full rounded-full bg-[#B45309] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F2EFE9] text-[#B45309] mb-4">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#141413]">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-[#5C5A55] max-w-xs">
                Explore custom photo frames, Porsche &amp; supercar shadowboxes, or
                design your own frame in our studio.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                <Link href="/shop" onClick={closeDrawer}>
                  <Button variant="primary" size="sm">
                    Browse Frames
                  </Button>
                </Link>
                <Link href="/customize" onClick={closeDrawer}>
                  <Button variant="outline" size="sm">
                    Open Customizer
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => {
              const lineTotal =
                (item.unitPriceInr + (item.customization?.customizationFeeInr ?? 0)) *
                item.quantity;
              return (
                <div
                  key={item.id}
                  className="flex gap-3.5 rounded-2xl border border-[#141413]/10 bg-white p-3.5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#141413]/10 bg-[#F2EFE9]"
                  >
                    <img
                      src={item.customization?.previewUrl || item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-[#141413] hover:text-[#B45309] line-clamp-1"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#5C5A55] hover:text-red-600 p-0.5 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#5C5A55] mt-0.5">{item.variantTitle}</p>

                    {item.customization && (
                      <div className="mt-1.5 rounded-lg bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] text-[#5C5A55] border border-[#141413]/8">
                        <span className="inline-flex items-center gap-1 font-medium text-[#B45309]">
                          <Sparkles className="h-3 w-3" /> Customized
                        </span>
                        <div className="mt-0.5 flex flex-wrap gap-x-2 gap-y-0.5">
                          {item.customization.frameSize && (
                            <span>Size: {item.customization.frameSize}</span>
                          )}
                          {item.customization.frameColor && (
                            <span>Color: {item.customization.frameColor}</span>
                          )}
                          {item.customization.matBoard && (
                            <span>Mat: {item.customization.matBoard}</span>
                          )}
                        </div>
                        {item.customization.customText && (
                          <p className="mt-0.5 truncate text-[#141413]">
                            “{item.customization.customText}”
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#141413]/15 bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-[#141413] hover:text-[#B45309] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold text-[#141413]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-[#141413] hover:text-[#B45309] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#141413]">
                        {formatINR(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer: Coupon & Summary */}
        {items.length > 0 && pricing && (
          <div className="border-t border-[#141413]/10 bg-white px-5 py-4 space-y-3.5">
            {/* Coupon input */}
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl border border-[#2D5A3C]/25 bg-[#E7F3EC] px-3 py-2 text-xs">
                <div className="flex items-center gap-2 text-[#2D5A3C] font-medium">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Coupon <strong>{coupon.code}</strong> applied (-
                    {formatINR(pricing.discountInr)})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-xs font-semibold text-[#141413]/70 hover:text-[#141413] underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleCouponSubmit} className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A55]" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. KALA10)"
                      className="w-full rounded-full border border-[#141413]/15 bg-[#FAF8F5] py-2 pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#5C5A55] focus:border-[#B45309] focus:outline-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={couponLoading}
                  >
                    {couponLoading ? "Checking..." : "Apply"}
                  </Button>
                </div>
                {couponError && (
                  <p className="text-xs text-red-600 pl-2">{couponError}</p>
                )}
              </form>
            )}

            {/* Breakdown */}
            <div className="space-y-1.5 text-xs text-[#5C5A55]">
              <div className="flex justify-between">
                <span>Subtotal (incl. GST)</span>
                <span className="font-medium text-[#141413]">
                  {formatINR(pricing.subtotalInr + pricing.customizationTotalInr)}
                </span>
              </div>
              {pricing.discountInr > 0 && (
                <div className="flex justify-between text-[#2D5A3C]">
                  <span>Discount ({coupon?.code})</span>
                  <span>-{formatINR(pricing.discountInr)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping (Standard)</span>
                <span className="font-medium text-[#141413]">
                  {pricing.shippingInr === 0 ? "FREE" : formatINR(pricing.shippingInr)}
                </span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>Included GST</span>
                <span>{formatINR(pricing.gstTotalInr)}</span>
              </div>
              <div className="flex justify-between border-t border-[#141413]/10 pt-2 text-sm font-bold text-[#141413]">
                <span>Estimated Total</span>
                <span>{formatINR(pricing.totalInr)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link href="/cart" onClick={closeDrawer}>
                <Button variant="outline" className="w-full" size="md">
                  View Cart
                </Button>
              </Link>
              <Link href="/checkout" onClick={closeDrawer}>
                <Button variant="brass" className="w-full" size="md">
                  Checkout
                </Button>
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
