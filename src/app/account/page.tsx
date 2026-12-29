"use client";

import React, { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart, useWishlist } from "@/components/cart/CartProvider";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatINR } from "@/lib/utils";
import type { AddressRow, OrderRow, ProductWithDetails } from "@/types/database";

type TabKey = "orders" | "addresses" | "wishlist" | "profile";

interface WishlistEntry {
  id: string;
  product_id: string;
  product?: ProductWithDetails | null;
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabKey) || "orders";

  const { addItem } = useCart();
  const { toggleWishlist } = useWishlist();

  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<{
    id: string;
    email?: string;
    fullName?: string;
    phone?: string;
  } | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [addresses, setAddresses] = useState<AddressRow[]>([]);
  const [wishlistItems, setWishlistItems] = useState<WishlistEntry[]>([]);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    landmark: "",
    city: "",
    state: "Maharashtra",
    pincode: "",
    label: "home" as "home" | "work" | "other",
    isDefault: false,
  });
  const [addrError, setAddrError] = useState<string | null>(null);

  const loadAccountData = useCallback(async () => {
    setLoading(true);
    try {
      const [addrRes, ordersRes, wishRes] = await Promise.all([
        fetch("/api/account/addresses"),
        fetch("/api/orders"),
        fetch("/api/wishlist"),
      ]);

      if (addrRes.ok) {
        const addrData = (await addrRes.json()) as {
          addresses?: AddressRow[];
          user?: { id: string; email?: string; fullName?: string; phone?: string };
        };
        if (addrData.user) setUserInfo(addrData.user);
        setAddresses(addrData.addresses ?? []);
      }

      if (ordersRes.ok) {
        const ordData = (await ordersRes.json()) as { orders?: OrderRow[] };
        setOrders(ordData.orders ?? []);
      }

      if (wishRes.ok) {
        const wishData = (await wishRes.json()) as { items?: WishlistEntry[] };
        setWishlistItems(wishData.items ?? []);
      }
    } catch {
      // Unauthenticated or network error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccountData();
  }, [loadAccountData]);

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  async function handleSaveAddress(e: FormEvent) {
    e.preventDefault();
    setAddrError(null);
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = (await res.json()) as { error?: string; address?: AddressRow };
    if (!res.ok) {
      setAddrError(data.error || "Could not save address.");
      return;
    }
    setShowAddressForm(false);
    setAddrForm({
      fullName: "",
      phone: "",
      addressLine1: "",
      addressLine2: "",
      landmark: "",
      city: "",
      state: "Maharashtra",
      pincode: "",
      label: "home",
      isDefault: false,
    });
    await loadAccountData();
  }

  async function handleDeleteAddress(id: string) {
    await fetch("/api/account/addresses", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await loadAccountData();
  }

  async function handleSetDefaultAddress(id: string) {
    await fetch("/api/account/addresses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isDefault: true }),
    });
    await loadAccountData();
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#5C5A55]">
        Loading your KalaFrame account...
      </div>
    );
  }

  if (!userInfo) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card className="p-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EFE9] text-[#B45309]">
            <User className="h-7 w-7" />
          </div>
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
            Sign in to view your account
          </h1>
          <p className="text-sm text-[#5C5A55]">
            Access your order history, live shipping updates, saved addresses,
            and wishlist.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link href="/login">
              <Button variant="primary">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button variant="outline">Create Account</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "orders", label: `Orders (${orders.length})`, icon: <Package className="h-4 w-4" /> },
    { key: "addresses", label: `Addresses (${addresses.length})`, icon: <MapPin className="h-4 w-4" /> },
    { key: "wishlist", label: `Wishlist (${wishlistItems.length})`, icon: <Heart className="h-4 w-4" /> },
    { key: "profile", label: "Profile", icon: <User className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/10 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            Customer Dashboard
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
            Hello, {userInfo.fullName || userInfo.email?.split("@")[0] || "Collector"}
          </h1>
          <p className="text-xs text-[#5C5A55] mt-0.5">{userInfo.email}</p>
        </div>

        <Button variant="outline" size="sm" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "bg-[#141413] text-[#FAF8F5]"
                : "bg-[#F2EFE9] text-[#141413] hover:bg-[#E6E0D4]"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Orders */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#141413]">
                No orders yet
              </p>
              <p className="text-sm text-[#5C5A55]">
                Once you place an order, you can track its framing and delivery
                status here.
              </p>
              <Link href="/shop" className="inline-block pt-2">
                <Button variant="brass" size="sm">
                  Start Shopping
                </Button>
              </Link>
            </Card>
          ) : (
            orders.map((order) => (
              <Card key={order.id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413]">
                      {order.order_number}
                    </span>
                    <Badge
                      variant={
                        order.status === "delivered"
                          ? "sage"
                          : order.status === "cancelled"
                          ? "outline"
                          : "brass"
                      }
                    >
                      {order.status.replace(/_/g, " ")}
                    </Badge>
                    <Badge variant="default">
                      {order.payment_method.toUpperCase()} &bull; {order.payment_status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#5C5A55]">
                    Placed on{" "}
                    {new Date(order.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-base font-bold text-[#141413]">
                    {formatINR(order.total_amount)}
                  </span>
                  <Link href={`/orders/${order.id}`}>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Addresses */}
      {activeTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
              Saved Delivery Addresses
            </h2>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddressForm((p) => !p)}
            >
              <Plus className="h-4 w-4" /> Add Address
            </Button>
          </div>

          {showAddressForm && (
            <Card className="p-6">
              <form onSubmit={handleSaveAddress} className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  placeholder="Full Name"
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <input
                  required
                  placeholder="10-digit Mobile"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Address Line 1"
                  value={addrForm.addressLine1}
                  onChange={(e) => setAddrForm({ ...addrForm, addressLine1: e.target.value })}
                  className="sm:col-span-2 rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <input
                  required
                  placeholder="State (e.g. Karnataka)"
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <input
                  required
                  maxLength={6}
                  placeholder="6-digit Pincode"
                  value={addrForm.pincode}
                  onChange={(e) =>
                    setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, "") })
                  }
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                />
                <select
                  value={addrForm.label}
                  onChange={(e) =>
                    setAddrForm({
                      ...addrForm,
                      label: e.target.value as "home" | "work" | "other",
                    })
                  }
                  className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                >
                  <option value="home">Home</option>
                  <option value="work">Work</option>
                  <option value="other">Other</option>
                </select>

                {addrError && (
                  <p className="sm:col-span-2 text-xs text-red-600">{addrError}</p>
                )}

                <div className="sm:col-span-2 flex gap-2 justify-end pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddressForm(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" variant="brass" size="sm">
                    Save Address
                  </Button>
                </div>
              </form>
            </Card>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <Card key={addr.id} className="p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <Badge variant={addr.is_default ? "brass" : "default"}>
                      {addr.label} {addr.is_default ? "• Default" : ""}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-[#5C5A55] hover:text-red-600 cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 font-semibold text-sm text-[#141413]">
                    {addr.full_name}
                  </p>
                  <p className="text-xs text-[#5C5A55] mt-1">
                    {addr.address_line_1}
                    {addr.address_line_2 ? `, ${addr.address_line_2}` : ""}
                  </p>
                  <p className="text-xs text-[#5C5A55]">
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-xs text-[#5C5A55] mt-1">Phone: {addr.phone}</p>
                </div>

                {!addr.is_default && (
                  <button
                    type="button"
                    onClick={() => handleSetDefaultAddress(addr.id)}
                    className="self-start text-xs font-semibold text-[#B45309] hover:underline cursor-pointer"
                  >
                    Set as default
                  </button>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Wishlist */}
      {activeTab === "wishlist" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistItems.length === 0 ? (
            <Card className="sm:col-span-2 lg:col-span-3 p-10 text-center space-y-3">
              <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#141413]">
                Your wishlist is empty
              </p>
              <Link href="/shop" className="inline-block">
                <Button variant="primary" size="sm">
                  Discover Frames
                </Button>
              </Link>
            </Card>
          ) : (
            wishlistItems.map((entry) => {
              const p = entry.product;
              if (!p) return null;
              const defaultVariant = p.variants?.[0];
              const primaryImage = p.images?.[0]?.url || "/images/products/cat-photo-frames.svg";
              return (
                <Card key={entry.id} className="p-4 flex flex-col justify-between gap-3">
                  <div>
                    <Link
                      href={`/products/${p.slug}`}
                      className="block aspect-square overflow-hidden rounded-xl bg-[#F2EFE9] mb-3"
                    >
                      <img
                        src={primaryImage}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <Link
                      href={`/products/${p.slug}`}
                      className="font-semibold text-sm text-[#141413] hover:text-[#B45309]"
                    >
                      {p.name}
                    </Link>
                    <p className="text-sm font-bold text-[#141413] mt-1">
                      {formatINR(defaultVariant?.price ?? p.base_price)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {defaultVariant && (
                      <Button
                        variant="primary"
                        size="sm"
                        className="flex-1"
                        onClick={() =>
                          addItem({
                            productId: p.id,
                            slug: p.slug,
                            name: p.name,
                            variantId: defaultVariant.id,
                            variantTitle: defaultVariant.title,
                            sku: defaultVariant.sku,
                            imageUrl: primaryImage,
                            unitPriceInr: defaultVariant.price,
                            gstRatePercent: p.gst_rate,
                            quantity: 1,
                          })
                        }
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        await toggleWishlist(p.id);
                        await loadAccountData();
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Tab 4: Profile */}
      {activeTab === "profile" && (
        <Card className="p-6 max-w-xl space-y-3">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
            Account Details
          </h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-[#141413]/10">
              <span className="text-[#5C5A55]">Full Name</span>
              <span className="font-medium text-[#141413]">
                {userInfo.fullName || "—"}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-[#141413]/10">
              <span className="text-[#5C5A55]">Email</span>
              <span className="font-medium text-[#141413]">{userInfo.email}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-[#5C5A55]">Mobile</span>
              <span className="font-medium text-[#141413]">
                {userInfo.phone || "Not set"}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#5C5A55]">
          Loading account...
        </div>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
