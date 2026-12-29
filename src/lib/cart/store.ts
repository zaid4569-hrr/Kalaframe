"use client";

import type {
  CouponRecord,
  PaymentMethod,
  PricingBreakdown,
  ShippingMethod,
} from "@/lib/pricing/calculator";
import { calculateOrderPricing } from "@/lib/pricing/calculator";

export interface CartCustomizationDetails {
  customizationId?: string;
  uploadedImageUrl?: string;
  uploadedStorageKey?: string;
  previewUrl?: string;
  frameColor?: string;
  frameSize?: string;
  finish?: string;
  matBoard?: string;
  customText?: string;
  customSubtext?: string;
  fontStyle?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  customizationFeeInr?: number;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  variantTitle: string;
  sku: string;
  imageUrl: string;
  unitPriceInr: number;
  gstRatePercent?: number;
  quantity: number;
  customization?: CartCustomizationDetails;
}

export interface CartState {
  items: CartItem[];
  coupon: CouponRecord | null;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  destinationState?: string;
}

export const CART_STORAGE_KEY = "kalaframe_cart_v1";
export const WISHLIST_STORAGE_KEY = "kalaframe_wishlist_v1";
export const CART_EVENT = "kalaframe:cart-updated";
export const WISHLIST_EVENT = "kalaframe:wishlist-updated";
export const CART_DRAWER_EVENT = "kalaframe:cart-drawer";

export const DEFAULT_CART_STATE: CartState = {
  items: [],
  coupon: null,
  shippingMethod: "standard",
  paymentMethod: "razorpay",
  destinationState: undefined,
};

export function readStoredCart(): CartState {
  if (typeof window === "undefined") return DEFAULT_CART_STATE;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return DEFAULT_CART_STATE;
    const parsed = JSON.parse(raw) as Partial<CartState>;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      coupon: parsed.coupon ?? null,
      shippingMethod: parsed.shippingMethod === "express" ? "express" : "standard",
      paymentMethod: parsed.paymentMethod === "cod" ? "cod" : "razorpay",
      destinationState: parsed.destinationState,
    };
  } catch {
    return DEFAULT_CART_STATE;
  }
}

export function writeStoredCart(state: CartState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: state }));
  } catch {
    // Ignore storage quota errors
  }
}

export function readStoredWishlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function writeStoredWishlist(productIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const unique = Array.from(new Set(productIds));
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(unique));
    window.dispatchEvent(new CustomEvent(WISHLIST_EVENT, { detail: unique }));
  } catch {
    // Ignore storage quota errors
  }
}

export function openCartDrawerGlobal(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CART_DRAWER_EVENT, { detail: { open: true } }));
}

export function computeCartPricing(state: CartState): PricingBreakdown | null {
  if (!state.items || state.items.length === 0) return null;
  return calculateOrderPricing({
    items: state.items.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      title: item.name,
      quantity: item.quantity,
      unitPriceInr: item.unitPriceInr,
      customizationFeeInr: item.customization?.customizationFeeInr ?? 0,
      gstRatePercent: item.gstRatePercent ?? 18,
    })),
    coupon: state.coupon,
    shippingMethod: state.shippingMethod,
    paymentMethod: state.paymentMethod,
    destinationState: state.destinationState,
  });
}
