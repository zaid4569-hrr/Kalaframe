"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatINR } from "@/lib/utils";

function CartPageContent() {
  const {
    items,
    itemCount,
    coupon,
    shippingMethod,
    pricing,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    setShippingMethod,
    couponLoading,
    couponError,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");

  async function handleApplyCoupon(e: FormEvent) {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    if (res.ok) setCouponInput("");
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#F2EFE9] text-[#B45309] mb-6">
          <ShoppingBag className="h-9 w-9" />
        </div>
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
          Your KalaFrame cart is empty
        </h1>
        <p className="mt-2 text-sm text-[#5C5A55] max-w-md mx-auto">
          Discover handcrafted Indian teak photo frames, collector supercar
          shadowboxes, or upload your own photo in our interactive frame studio.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/shop">
            <Button variant="primary" size="lg">
              Explore Catalog
            </Button>
          </Link>
          <Link href="/customize">
            <Button variant="brass" size="lg">
              Design Custom Frame
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const freeThreshold = 999;
  const amountRemaining = pricing?.amountToFreeShippingInr ?? freeThreshold;
  const progressPct = pricing
    ? Math.min(100, Math.round(((freeThreshold - amountRemaining) / freeThreshold) * 100))
    : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#141413]/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            Shopping Bag
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
            Your Cart ({itemCount} {itemCount === 1 ? "item" : "items"})
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-[#5C5A55] hover:text-red-600 underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Cart Items */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Banner */}
          <Card className="bg-[#F2EFE9]/70 p-4">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#141413]">
              <Truck className="h-4 w-4 text-[#B45309] shrink-0" />
              {pricing?.freeShippingUnlocked ? (
                <span className="text-[#2D5A3C] font-semibold">
                  You&apos;ve unlocked FREE standard pan-India shipping!
                </span>
              ) : (
                <span>
                  Add{" "}
                  <strong className="text-[#B45309]">
                    {formatINR(amountRemaining)}
                  </strong>{" "}
                  more to unlock free standard shipping (above ₹999).
                </span>
              )}
            </div>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#141413]/10">
              <div
                className="h-full rounded-full bg-[#B45309] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </Card>

          {items.map((item) => {
            const customFee = item.customization?.customizationFeeInr ?? 0;
            const unitTotal = item.unitPriceInr + customFee;
            const lineTotal = unitTotal * item.quantity;

            return (
              <Card key={item.id} className="p-4 sm:p-5">
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    href={`/products/${item.slug}`}
                    className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[#141413]/10 bg-[#F2EFE9]"
                  >
                    <img
                      src={item.customization?.previewUrl || item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={`/products/${item.slug}`}
                            className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] hover:text-[#B45309]"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-[#5C5A55] mt-0.5">
                            Variant: {item.variantTitle} &bull; SKU: {item.sku}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="rounded-full p-1.5 text-[#5C5A55] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {item.customization && (
                        <div className="mt-2.5 rounded-xl border border-[#141413]/10 bg-[#FAF8F5] p-3 text-xs text-[#5C5A55]">
                          <div className="flex items-center gap-1.5 font-semibold text-[#B45309] mb-1">
                            <Sparkles className="h-3.5 w-3.5" /> Custom Frame
                            Configuration
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {item.customization.frameSize && (
                              <span>Size: {item.customization.frameSize}</span>
                            )}
                            {item.customization.frameColor && (
                              <span>Color: {item.customization.frameColor}</span>
                            )}
                            {item.customization.finish && (
                              <span>Finish: {item.customization.finish}</span>
                            )}
                            {item.customization.matBoard && (
                              <span>Mat: {item.customization.matBoard}</span>
                            )}
                          </div>
                          {item.customization.customText && (
                            <p className="mt-1.5 text-[#141413]">
                              Engraving / Text:{" "}
                              <strong>“{item.customization.customText}”</strong>
                            </p>
                          )}
                          {item.customization.giftWrap && (
                            <p className="mt-1 text-[#2D5A3C]">
                              + Gift Wrap{" "}
                              {item.customization.giftMessage
                                ? `(${item.customization.giftMessage})`
                                : ""}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#141413]/15 bg-[#FAF8F5]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="p-2 text-[#141413] hover:text-[#B45309] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-3 text-sm font-semibold text-[#141413]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="p-2 text-[#141413] hover:text-[#B45309] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-bold text-[#141413]">
                          {formatINR(lineTotal)}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-[11px] text-[#5C5A55]">
                            {formatINR(unitTotal)} each
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-4">
          <Card className="sticky top-24 p-6 space-y-5">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
              Order Summary
            </h2>

            {/* Delivery Speed */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55] mb-2">
                Delivery Method
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShippingMethod("standard")}
                  className={`rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                    shippingMethod === "standard"
                      ? "border-[#141413] bg-[#FAF8F5] font-semibold"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div>Standard (4–6d)</div>
                  <div className="text-[#B45309] mt-0.5">
                    {pricing?.freeShippingUnlocked ? "FREE" : "₹79"}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setShippingMethod("express")}
                  className={`rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                    shippingMethod === "express"
                      ? "border-[#141413] bg-[#FAF8F5] font-semibold"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div>Express Air (2–3d)</div>
                  <div className="text-[#B45309] mt-0.5">₹149</div>
                </button>
              </div>
            </div>

            {/* Coupon */}
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl border border-[#2D5A3C]/25 bg-[#E7F3EC] px-3.5 py-2.5 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-[#2D5A3C]">
                  <CheckCircle2 className="h-4 w-4" />
                  {coupon.code} (-{formatINR(pricing?.discountInr ?? 0)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="font-semibold text-[#141413] underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A55]" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Coupon code (e.g. KALA10)"
                      className="w-full rounded-full border border-[#141413]/15 bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs text-[#141413] focus:border-[#B45309] focus:outline-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    disabled={couponLoading}
                  >
                    {couponLoading ? "..." : "Apply"}
                  </Button>
                </div>
                {couponError && (
                  <p className="text-xs text-red-600 pl-2">{couponError}</p>
                )}
              </form>
            )}

            {/* Totals */}
            {pricing && (
              <div className="space-y-2 border-t border-[#141413]/10 pt-4 text-sm">
                <div className="flex justify-between text-[#5C5A55]">
                  <span>Items Subtotal</span>
                  <span className="text-[#141413] font-medium">
                    {formatINR(pricing.subtotalInr)}
                  </span>
                </div>
                {pricing.customizationTotalInr > 0 && (
                  <div className="flex justify-between text-[#5C5A55]">
                    <span>Customization Fee</span>
                    <span className="text-[#141413] font-medium">
                      {formatINR(pricing.customizationTotalInr)}
                    </span>
                  </div>
                )}
                {pricing.discountInr > 0 && (
                  <div className="flex justify-between text-[#2D5A3C]">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(pricing.discountInr)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5C5A55]">
                  <span>Shipping</span>
                  <span className="text-[#141413] font-medium">
                    {pricing.shippingInr === 0
                      ? "FREE"
                      : formatINR(pricing.shippingInr)}
                  </span>
                </div>
                <div className="flex justify-between text-xs text-[#5C5A55]">
                  <span>Included GST (12–18%)</span>
                  <span>{formatINR(pricing.gstTotalInr)}</span>
                </div>
                <div className="flex justify-between border-t border-[#141413]/10 pt-3 text-base font-bold text-[#141413]">
                  <span>Total Payable</span>
                  <span>{formatINR(pricing.totalInr)}</span>
                </div>
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <Link href="/checkout" className="block">
                <Button variant="brass" size="lg" className="w-full">
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/shop" className="block">
                <Button variant="outline" size="md" className="w-full">
                  Continue Shopping
                </Button>
              </Link>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-[#5C5A55] pt-1">
              <ShieldCheck className="h-4 w-4 text-[#2D5A3C]" />
              <span>100% Secure Razorpay &amp; COD Checkout</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return <CartPageContent />;
}
