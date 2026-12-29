"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  CouponRecord,
  PaymentMethod,
  PricingBreakdown,
  ShippingMethod,
} from "@/lib/pricing/calculator";
import {
  CART_DRAWER_EVENT,
  CART_EVENT,
  computeCartPricing,
  DEFAULT_CART_STATE,
  openCartDrawerGlobal,
  readStoredCart,
  readStoredWishlist,
  WISHLIST_EVENT,
  writeStoredCart,
  writeStoredWishlist,
  type CartItem,
  type CartState,
} from "@/lib/cart/store";

export type { CartItem, CartState, CartCustomizationDetails } from "@/lib/cart/store";

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  coupon: CouponRecord | null;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  destinationState?: string;
  pricing: PricingBreakdown | null;
  isDrawerOpen: boolean;
  isSyncing: boolean;
  couponLoading: boolean;
  couponError: string | null;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (
    item: Omit<CartItem, "id"> & { id?: string },
    options?: { openDrawer?: boolean }
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeItem: (itemId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  setShippingMethod: (method: ShippingMethod) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setDestinationState: (state: string | undefined) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function makeCartItemId(item: Omit<CartItem, "id"> & { id?: string }): string {
  if (item.id) return item.id;
  if (item.customization) {
    return `${item.productId}:${item.variantId}:custom:${Date.now()}:${Math.random()
      .toString(36)
      .slice(2, 7)}`;
  }
  return `${item.productId}:${item.variantId}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CartState>(DEFAULT_CART_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    setState(readStoredCart());
    setHydrated(true);

    const onCartEvent = (e: Event) => {
      const detail = (e as CustomEvent<CartState>).detail;
      if (detail) setState(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kalaframe_cart_v1") {
        setState(readStoredCart());
      }
    };
    const onDrawerEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setIsDrawerOpen(Boolean(detail?.open ?? true));
    };

    window.addEventListener(CART_EVENT, onCartEvent);
    window.addEventListener("storage", onStorage);
    window.addEventListener(CART_DRAWER_EVENT, onDrawerEvent);
    return () => {
      window.removeEventListener(CART_EVENT, onCartEvent);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CART_DRAWER_EVENT, onDrawerEvent);
    };
  }, []);

  // Best-effort background sync with /api/cart for signed-in users
  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    (async () => {
      try {
        setIsSyncing(true);
        const res = await fetch("/api/cart", { method: "GET" });
        if (!res.ok) return;
        const data = (await res.json()) as { items?: CartItem[] };
        if (active && Array.isArray(data.items) && data.items.length > 0 && state.items.length === 0) {
          const next = { ...state, items: data.items };
          setState(next);
          writeStoredCart(next);
        }
      } catch {
        // Offline or unauthenticated; localStorage remains source of truth
      } finally {
        if (active) setIsSyncing(false);
      }
    })();
    return () => {
      active = false;
    };
    // Only run once after initial hydration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const commitState = useCallback((updater: (prev: CartState) => CartState) => {
    setState((prev) => {
      const next = updater(prev);
      writeStoredCart(next);
      return next;
    });
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (
      newItem: Omit<CartItem, "id"> & { id?: string },
      options?: { openDrawer?: boolean }
    ) => {
      commitState((prev) => {
        const id = makeCartItemId(newItem);
        const existingIndex = prev.items.findIndex(
          (i) =>
            i.id === id ||
            (!i.customization &&
              !newItem.customization &&
              i.productId === newItem.productId &&
              i.variantId === newItem.variantId)
        );

        let items: CartItem[];
        if (existingIndex >= 0) {
          items = prev.items.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: Math.min(20, item.quantity + newItem.quantity) }
              : item
          );
        } else {
          items = [...prev.items, { ...newItem, id }];
        }
        return { ...prev, items };
      });

      if (options?.openDrawer !== false) {
        setIsDrawerOpen(true);
      }

      // Best-effort server sync
      fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: newItem.productId,
          variantId: newItem.variantId,
          quantity: newItem.quantity,
          customization: newItem.customization,
        }),
      }).catch(() => {});
    },
    [commitState]
  );

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) => {
      commitState((prev) => {
        if (quantity <= 0) {
          return { ...prev, items: prev.items.filter((i) => i.id !== itemId) };
        }
        return {
          ...prev,
          items: prev.items.map((i) =>
            i.id === itemId ? { ...i, quantity: Math.min(20, quantity) } : i
          ),
        };
      });

      fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItemId: itemId, quantity }),
      }).catch(() => {});
    },
    [commitState]
  );

  const removeItem = useCallback(
    (itemId: string) => {
      commitState((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.id !== itemId),
      }));

      fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItemId: itemId }),
      }).catch(() => {});
    },
    [commitState]
  );

  const clearCart = useCallback(() => {
    commitState(() => DEFAULT_CART_STATE);
    setCouponError(null);
  }, [commitState]);

  const pricing = useMemo(() => computeCartPricing(state), [state]);

  const applyCoupon = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; error?: string }> => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setCouponError("Please enter a coupon code.");
        return { ok: false, error: "Please enter a coupon code." };
      }

      setCouponLoading(true);
      setCouponError(null);
      try {
        const subtotalInr = pricing?.subtotalInr ?? 0;
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, subtotalInr }),
        });
        const data = (await res.json()) as {
          valid?: boolean;
          coupon?: CouponRecord;
          error?: string;
        };

        if (!res.ok || !data.valid || !data.coupon) {
          const msg = data.error || "Invalid or expired coupon code.";
          setCouponError(msg);
          return { ok: false, error: msg };
        }

        commitState((prev) => ({ ...prev, coupon: data.coupon! }));
        return { ok: true };
      } catch {
        const msg = "Could not validate coupon. Please try again.";
        setCouponError(msg);
        return { ok: false, error: msg };
      } finally {
        setCouponLoading(false);
      }
    },
    [commitState, pricing?.subtotalInr]
  );

  const removeCoupon = useCallback(() => {
    setCouponError(null);
    commitState((prev) => ({ ...prev, coupon: null }));
  }, [commitState]);

  const setShippingMethod = useCallback(
    (shippingMethod: ShippingMethod) => {
      commitState((prev) => ({ ...prev, shippingMethod }));
    },
    [commitState]
  );

  const setPaymentMethod = useCallback(
    (paymentMethod: PaymentMethod) => {
      commitState((prev) => ({ ...prev, paymentMethod }));
    },
    [commitState]
  );

  const setDestinationState = useCallback(
    (destinationState: string | undefined) => {
      commitState((prev) => ({ ...prev, destinationState }));
    },
    [commitState]
  );

  const itemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const value: CartContextValue = {
    items: state.items,
    itemCount,
    coupon: state.coupon,
    shippingMethod: state.shippingMethod,
    paymentMethod: state.paymentMethod,
    destinationState: state.destinationState,
    pricing,
    isDrawerOpen,
    isSyncing,
    couponLoading,
    couponError,
    openDrawer,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    setShippingMethod,
    setPaymentMethod,
    setDestinationState,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

/**
 * Works both inside <CartProvider> and standalone (e.g. Header/ProductCard outside provider).
 */
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  const [fallbackState, setFallbackState] = useState<CartState>(DEFAULT_CART_STATE);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  useEffect(() => {
    if (ctx) return;
    setFallbackState(readStoredCart());
    const onCartEvent = (e: Event) => {
      const detail = (e as CustomEvent<CartState>).detail;
      if (detail) setFallbackState(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kalaframe_cart_v1") {
        setFallbackState(readStoredCart());
      }
    };
    window.addEventListener(CART_EVENT, onCartEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CART_EVENT, onCartEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, [ctx]);

  if (ctx) return ctx;

  const pricing = computeCartPricing(fallbackState);
  const itemCount = fallbackState.items.reduce((s, i) => s + i.quantity, 0);

  return {
    items: fallbackState.items,
    itemCount,
    coupon: fallbackState.coupon,
    shippingMethod: fallbackState.shippingMethod,
    paymentMethod: fallbackState.paymentMethod,
    destinationState: fallbackState.destinationState,
    pricing,
    isDrawerOpen: false,
    isSyncing: false,
    couponLoading,
    couponError,
    openDrawer: openCartDrawerGlobal,
    closeDrawer: () => {},
    addItem: (newItem, options) => {
      const current = readStoredCart();
      const id = makeCartItemId(newItem);
      const existingIndex = current.items.findIndex(
        (i) =>
          i.id === id ||
          (!i.customization &&
            !newItem.customization &&
            i.productId === newItem.productId &&
            i.variantId === newItem.variantId)
      );
      const items =
        existingIndex >= 0
          ? current.items.map((item, idx) =>
              idx === existingIndex
                ? { ...item, quantity: Math.min(20, item.quantity + newItem.quantity) }
                : item
            )
          : [...current.items, { ...newItem, id }];
      writeStoredCart({ ...current, items });
      if (options?.openDrawer !== false) openCartDrawerGlobal();
    },
    updateQuantity: (itemId, quantity) => {
      const current = readStoredCart();
      const items =
        quantity <= 0
          ? current.items.filter((i) => i.id !== itemId)
          : current.items.map((i) =>
              i.id === itemId ? { ...i, quantity: Math.min(20, quantity) } : i
            );
      writeStoredCart({ ...current, items });
    },
    removeItem: (itemId) => {
      const current = readStoredCart();
      writeStoredCart({
        ...current,
        items: current.items.filter((i) => i.id !== itemId),
      });
    },
    clearCart: () => writeStoredCart(DEFAULT_CART_STATE),
    applyCoupon: async (rawCode) => {
      setCouponLoading(true);
      setCouponError(null);
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: rawCode.trim().toUpperCase(),
            subtotalInr: pricing?.subtotalInr ?? 0,
          }),
        });
        const data = (await res.json()) as {
          valid?: boolean;
          coupon?: CouponRecord;
          error?: string;
        };
        if (!res.ok || !data.valid || !data.coupon) {
          const msg = data.error || "Invalid coupon code";
          setCouponError(msg);
          return { ok: false, error: msg };
        }
        const current = readStoredCart();
        writeStoredCart({ ...current, coupon: data.coupon });
        return { ok: true };
      } catch {
        setCouponError("Could not validate coupon");
        return { ok: false, error: "Could not validate coupon" };
      } finally {
        setCouponLoading(false);
      }
    },
    removeCoupon: () => {
      const current = readStoredCart();
      writeStoredCart({ ...current, coupon: null });
    },
    setShippingMethod: (shippingMethod) => {
      const current = readStoredCart();
      writeStoredCart({ ...current, shippingMethod });
    },
    setPaymentMethod: (paymentMethod) => {
      const current = readStoredCart();
      writeStoredCart({ ...current, paymentMethod });
    },
    setDestinationState: (destinationState) => {
      const current = readStoredCart();
      writeStoredCart({ ...current, destinationState });
    },
  };
}

export function useWishlist() {
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    setWishlistIds(readStoredWishlist());
    const onWishlistEvent = (e: Event) => {
      const detail = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(detail)) setWishlistIds(detail);
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kalaframe_wishlist_v1") {
        setWishlistIds(readStoredWishlist());
      }
    };
    window.addEventListener(WISHLIST_EVENT, onWishlistEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(WISHLIST_EVENT, onWishlistEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const toggleWishlist = useCallback(async (productId: string, variantId?: string) => {
    const current = readStoredWishlist();
    const exists = current.includes(productId);
    const next = exists
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    writeStoredWishlist(next);

    try {
      await fetch("/api/wishlist", {
        method: exists ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, variantId }),
      });
    } catch {
      // Ignore when unauthenticated
    }
  }, []);

  return {
    wishlistIds,
    count: wishlistIds.length,
    isWishlisted,
    toggleWishlist,
  };
}
