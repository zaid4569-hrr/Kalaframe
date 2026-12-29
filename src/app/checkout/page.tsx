"use client";

import React, { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatINR } from "@/lib/utils";
import type { AddressRow } from "@/types/database";

const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (resp: unknown) => void) => void;
    };
  }
}

function CheckoutContent() {
  const router = useRouter();
  const {
    items,
    coupon,
    shippingMethod,
    paymentMethod,
    pricing,
    applyCoupon,
    removeCoupon,
    setShippingMethod,
    setPaymentMethod,
    setDestinationState,
    clearCart,
    couponLoading,
    couponError,
  } = useCart();

  const [savedAddresses, setSavedAddresses] = useState<AddressRow[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [pincode, setPincode] = useState("");
  const [label, setLabel] = useState<"home" | "work" | "other">("home");
  const [saveAddress, setSaveAddress] = useState(true);

  const [sameBilling, setSameBilling] = useState(true);
  const [billingName, setBillingName] = useState("");
  const [billingLine1, setBillingLine1] = useState("");
  const [billingCity, setBillingCity] = useState("");
  const [billingState, setBillingState] = useState("Maharashtra");
  const [billingPincode, setBillingPincode] = useState("");

  const [customerNote, setCustomerNote] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  useEffect(() => {
    setDestinationState(state);
  }, [state, setDestinationState]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/account/addresses");
        if (!res.ok) return;
        const data = (await res.json()) as {
          addresses?: AddressRow[];
          user?: { email?: string; fullName?: string; phone?: string };
        };
        if (!active) return;
        if (data.user?.email) setEmail((prev) => prev || data.user!.email!);
        if (data.user?.fullName) setFullName((prev) => prev || data.user!.fullName!);
        if (data.user?.phone) setPhone((prev) => prev || data.user!.phone!);
        if (Array.isArray(data.addresses) && data.addresses.length > 0) {
          setSavedAddresses(data.addresses);
          const def = data.addresses.find((a) => a.is_default) ?? data.addresses[0];
          if (def) {
            setSelectedAddressId(def.id);
            applyAddressToForm(def);
          }
        }
      } catch {
        // Guest checkout
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function applyAddressToForm(addr: AddressRow) {
    setFullName(addr.full_name);
    setPhone(addr.phone);
    setAddressLine1(addr.address_line_1);
    setAddressLine2(addr.address_line_2 ?? "");
    setLandmark(addr.landmark ?? "");
    setCity(addr.city);
    setState(addr.state);
    setPincode(addr.pincode);
    setLabel((addr.label as "home" | "work" | "other") || "home");
  }

  async function handleCouponSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await applyCoupon(couponInput);
    if (res.ok) setCouponInput("");
  }

  async function handlePlaceOrder(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (items.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = `kf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addressId: selectedAddressId || undefined,
          customerEmail: email.trim(),
          customerPhone: phone.trim(),
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2.trim(),
            landmark: landmark.trim(),
            city: city.trim(),
            state,
            pincode: pincode.trim(),
            country: "India",
            label,
            isDefault: saveAddress,
          },
          billingAddress: sameBilling
            ? undefined
            : {
                fullName: billingName.trim() || fullName.trim(),
                phone: phone.trim(),
                addressLine1: billingLine1.trim(),
                city: billingCity.trim(),
                state: billingState,
                pincode: billingPincode.trim(),
                country: "India",
              },
          paymentMethod,
          shippingMethod,
          couponCode: coupon?.code,
          customerNote: customerNote.trim() || undefined,
          saveAddress,
          idempotencyKey,
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
            customization: item.customization,
          })),
        }),
      });

      const orderData = (await orderRes.json()) as {
        error?: string;
        order?: { id: string; order_number: string; total_amount: number };
      };

      if (!orderRes.ok || !orderData.order) {
        setErrorMsg(orderData.error || "Could not create order. Please check your details.");
        setSubmitting(false);
        return;
      }

      const createdOrder = orderData.order;

      // Cash on Delivery flow
      if (paymentMethod === "cod") {
        clearCart();
        router.push(`/orders/${createdOrder.id}?success=1`);
        return;
      }

      // Razorpay flow: create server-verified Razorpay order
      const rzpRes = await fetch("/api/payments/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: createdOrder.id }),
      });

      const rzpData = (await rzpRes.json()) as {
        error?: string;
        razorpayOrderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        demoMode?: boolean;
      };

      if (!rzpRes.ok || !rzpData.razorpayOrderId) {
        setErrorMsg(
          rzpData.error || "Could not initialize Razorpay checkout. Please try COD or retry."
        );
        setSubmitting(false);
        return;
      }

      // If Razorpay script isn't loaded or demoMode is active (no live key), provide clean fallback
      if (!window.Razorpay || !rzpData.keyId || rzpData.demoMode) {
        setErrorMsg(
          "Razorpay live keys are not configured in this environment. Order created as pending—switch to Cash on Delivery or configure RAZORPAY_KEY_ID."
        );
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency || "INR",
        name: "KalaFrame Studio",
        description: `Order ${createdOrder.order_number}`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: {
          color: "#B45309",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: createdOrder.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              error?: string;
            };
            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMsg(
                verifyData.error ||
                  "Payment signature verification failed. Please contact support."
              );
              setSubmitting(false);
              return;
            }
            clearCart();
            router.push(`/orders/${createdOrder.id}?success=1`);
          } catch {
            setErrorMsg("Network error verifying payment. Please check your order status.");
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rzp.on("payment.failed", () => {
        setErrorMsg("Payment failed or was cancelled. You can retry or choose COD.");
        setSubmitting(false);
      });

      rzp.open();
    } catch {
      setErrorMsg("Something went wrong placing your order. Please try again.");
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-[#5C5A55]">
          Add a frame or custom artwork before proceeding to checkout.
        </p>
        <Link href="/shop" className="mt-6 inline-block">
          <Button variant="primary">Browse Frames</Button>
        </Link>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setRazorpayLoaded(true)}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="border-b border-[#141413]/10 pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            Secure Checkout
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
            Complete Your Order
          </h1>
        </div>

        <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Column: Forms */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Addresses */}
            {savedAddresses.length > 0 && (
              <Card className="p-5">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 text-[#B45309]" /> Saved Addresses
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => {
                        setSelectedAddressId(addr.id);
                        applyAddressToForm(addr);
                      }}
                      className={`rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                        selectedAddressId === addr.id
                          ? "border-[#B45309] bg-[#FEF3C7]/25"
                          : "border-[#141413]/15 hover:border-[#141413]/40"
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold text-[#141413]">
                        <span className="uppercase">{addr.label}</span>
                        {addr.is_default && (
                          <span className="text-[10px] text-[#B45309]">Default</span>
                        )}
                      </div>
                      <p className="mt-1 font-medium text-[#141413]">{addr.full_name}</p>
                      <p className="text-[#5C5A55] line-clamp-2">
                        {addr.address_line_1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              </Card>
            )}

            {/* Contact & Shipping */}
            <Card className="p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
                1. Contact &amp; Shipping Address
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Sharma"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@example.com"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    10-digit Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Address Line 1 (Flat, House, Building) *
                  </label>
                  <input
                    required
                    type="text"
                    value={addressLine1}
                    onChange={(e) => {
                      setSelectedAddressId("");
                      setAddressLine1(e.target.value);
                    }}
                    placeholder="402, Indiranagar Residency, 100 Feet Road"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Street / Sector"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="Near Metro Station"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    City *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    State *
                  </label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    6-digit Pincode *
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={6}
                    pattern="[1-9][0-9]{5}"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                    placeholder="560038"
                    className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#B45309] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#141413] mb-1">
                    Address Type
                  </label>
                  <div className="flex gap-2">
                    {(["home", "work", "other"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setLabel(t)}
                        className={`flex-1 rounded-xl border py-2 text-xs font-medium capitalize cursor-pointer ${
                          label === t
                            ? "border-[#141413] bg-[#141413] text-[#FAF8F5]"
                            : "border-[#141413]/15 text-[#141413]"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#5C5A55] pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameBilling}
                  onChange={(e) => setSameBilling(e.target.checked)}
                  className="rounded border-[#141413]/30 accent-[#B45309]"
                />
                Billing address is the same as shipping address
              </label>

              {!sameBilling && (
                <div className="grid gap-3 sm:grid-cols-2 border-t border-[#141413]/10 pt-4">
                  <input
                    type="text"
                    required
                    value={billingName}
                    onChange={(e) => setBillingName(e.target.value)}
                    placeholder="Billing Full Name"
                    className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={billingLine1}
                    onChange={(e) => setBillingLine1(e.target.value)}
                    placeholder="Billing Address Line 1"
                    className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={billingCity}
                    onChange={(e) => setBillingCity(e.target.value)}
                    placeholder="Billing City"
                    className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={billingState}
                      onChange={(e) => setBillingState(e.target.value)}
                      className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-2.5 py-2 text-sm"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={billingPincode}
                      onChange={(e) => setBillingPincode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Pincode"
                      className="rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 text-xs text-[#5C5A55] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="rounded border-[#141413]/30 accent-[#B45309]"
                />
                Save this address to my account for faster future checkouts
              </label>
            </Card>

            {/* Delivery Method */}
            <Card className="p-6 space-y-3">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413] flex items-center gap-2">
                <Truck className="h-5 w-5 text-[#B45309]" /> 2. Delivery Method
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setShippingMethod("standard")}
                  className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    shippingMethod === "standard"
                      ? "border-[#141413] bg-[#FAF8F5]"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold text-sm text-[#141413]">
                    <span>Standard Courier</span>
                    <span className="text-[#B45309]">
                      {pricing?.freeShippingUnlocked ? "FREE" : "₹79"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C5A55]">
                    Delivered in 4–6 business days with protective corner foam.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setShippingMethod("express")}
                  className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    shippingMethod === "express"
                      ? "border-[#141413] bg-[#FAF8F5]"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold text-sm text-[#141413]">
                    <span>Express Air</span>
                    <span className="text-[#B45309]">₹149</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C5A55]">
                    Priority dispatch &amp; air transit in 2–3 business days.
                  </p>
                </button>
              </div>
            </Card>

            {/* Payment Method */}
            <Card className="p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413] flex items-center gap-2">
                <Lock className="h-5 w-5 text-[#B45309]" /> 3. Payment Method
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    paymentMethod === "razorpay"
                      ? "border-[#141413] bg-[#FAF8F5]"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-semibold text-sm text-[#141413]">
                      <CreditCard className="h-4 w-4 text-[#B45309]" /> Razorpay Online
                    </span>
                    <span className="rounded-full bg-[#E7F3EC] px-2 py-0.5 text-[10px] font-semibold text-[#2D5A3C]">
                      Instant
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C5A55]">
                    UPI (GPay, PhonePe, Paytm), Cards, Netbanking &amp; Wallets.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("cod")}
                  className={`rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    paymentMethod === "cod"
                      ? "border-[#141413] bg-[#FAF8F5]"
                      : "border-[#141413]/15 hover:border-[#141413]/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-semibold text-sm text-[#141413]">
                      <Banknote className="h-4 w-4 text-[#B45309]" /> Cash on Delivery
                    </span>
                    <span className="text-xs font-semibold text-[#B45309]">+₹49</span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C5A55]">
                    Pay in cash or UPI at your doorstep on delivery.
                  </p>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#141413] mb-1">
                  Order / Delivery Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Any special framing or delivery instructions..."
                  className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-sm focus:border-[#B45309] focus:outline-none"
                />
              </div>
            </Card>
          </div>

          {/* Right Column: Server-Verified Order Summary */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24 p-6 space-y-5">
              <h2 className="font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-[#141413]">
                Order Summary
              </h2>

              <div className="max-h-64 overflow-y-auto space-y-3 pr-1">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#141413]/10 bg-[#F2EFE9]">
                      <img
                        src={item.customization?.previewUrl || item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#141413] px-1 text-[10px] font-bold text-white">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#141413] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5C5A55] truncate">
                        {item.variantTitle}
                      </p>
                      {item.customization && (
                        <p className="text-[11px] text-[#B45309] inline-flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> Custom:{" "}
                          {item.customization.frameSize || "Standard"}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-[#141413]">
                      {formatINR(
                        (item.unitPriceInr +
                          (item.customization?.customizationFeeInr ?? 0)) *
                          item.quantity
                      )}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl border border-[#2D5A3C]/25 bg-[#E7F3EC] px-3.5 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#2D5A3C]">
                    <CheckCircle2 className="h-4 w-4" />
                    {coupon.code} applied (-{formatINR(pricing?.discountInr ?? 0)})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="font-semibold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-1">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5C5A55]" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Promo code"
                        className="w-full rounded-full border border-[#141413]/15 bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs focus:border-[#B45309] focus:outline-none"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={couponLoading}
                      onClick={() => handleCouponSubmit({ preventDefault: () => {} } as FormEvent)}
                    >
                      {couponLoading ? "..." : "Apply"}
                    </Button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-red-600 pl-2">{couponError}</p>
                  )}
                </div>
              )}

              {/* Totals */}
              {pricing && (
                <div className="space-y-2 border-t border-[#141413]/10 pt-4 text-sm">
                  <div className="flex justify-between text-[#5C5A55]">
                    <span>Subtotal</span>
                    <span className="text-[#141413] font-medium">
                      {formatINR(pricing.subtotalInr + pricing.customizationTotalInr)}
                    </span>
                  </div>
                  {pricing.discountInr > 0 && (
                    <div className="flex justify-between text-[#2D5A3C]">
                      <span>Discount</span>
                      <span>-{formatINR(pricing.discountInr)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5C5A55]">
                    <span>Shipping ({shippingMethod})</span>
                    <span className="text-[#141413] font-medium">
                      {pricing.shippingInr === 0
                        ? "FREE"
                        : formatINR(pricing.shippingInr)}
                    </span>
                  </div>
                  {pricing.codFeeInr > 0 && (
                    <div className="flex justify-between text-[#5C5A55]">
                      <span>COD Handling Fee</span>
                      <span className="text-[#141413] font-medium">
                        {formatINR(pricing.codFeeInr)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-[#5C5A55]">
                    <span>
                      GST Included{" "}
                      {pricing.igstInr > 0
                        ? `(IGST ${formatINR(pricing.igstInr)})`
                        : `(CGST ${formatINR(pricing.cgstInr)} + SGST ${formatINR(
                            pricing.sgstInr
                          )})`}
                    </span>
                    <span>{formatINR(pricing.gstTotalInr)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#141413]/10 pt-3 text-lg font-bold text-[#141413]">
                    <span>Total Payable</span>
                    <span>{formatINR(pricing.totalInr)}</span>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}

              <Button
                type="submit"
                variant="brass"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting
                  ? "Processing Order..."
                  : paymentMethod === "razorpay"
                  ? `Pay ${pricing ? formatINR(pricing.totalInr) : ""} with Razorpay`
                  : `Place COD Order (${pricing ? formatINR(pricing.totalInr) : ""})`}
              </Button>

              <div className="flex items-center justify-center gap-2 text-xs text-[#5C5A55]">
                <ShieldCheck className="h-4 w-4 text-[#2D5A3C]" />
                <span>
                  {razorpayLoaded
                    ? "256-bit Encrypted Razorpay Checkout"
                    : "Server-Verified Pricing & GST Invoice"}
                </span>
              </div>
            </Card>
          </div>
        </form>
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return <CheckoutContent />;
}
