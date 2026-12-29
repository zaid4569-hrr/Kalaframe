"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  Sparkles,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatINR } from "@/lib/utils";
import type {
  OrderItemRow,
  OrderRow,
  PaymentRow,
  ShippingUpdateRow,
} from "@/types/database";

const ORDER_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Crafting / Printing" },
  { key: "packed", label: "Quality Check & Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

interface OrderDetailResponse {
  order: OrderRow;
  items: OrderItemRow[];
  payments: PaymentRow[];
  shippingUpdates: ShippingUpdateRow[];
}

function OrderDetailsContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const isSuccess = searchParams.get("success") === "1";

  const [data, setData] = useState<OrderDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!params?.id) return;
    try {
      const res = await fetch(`/api/orders/${params.id}`);
      const json = (await res.json()) as OrderDetailResponse & { error?: string };
      if (!res.ok) {
        setError(json.error || "Order not found");
        return;
      }
      setData(json);
    } catch {
      setError("Failed to load order details.");
    } finally {
      setLoading(false);
    }
  }, [params?.id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  async function handleCancelOrder() {
    if (!data?.order) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/orders/${data.order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (res.ok) {
        await loadOrder();
      }
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[#5C5A55]">
        Loading order details...
      </div>
    );
  }

  if (error || !data?.order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card className="p-8 space-y-4">
          <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-[#141413]">
            {error || "Order not found"}
          </h1>
          <Link href="/account">
            <Button variant="primary">Go to My Account</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const { order, items, payments, shippingUpdates } = data;
  const activeStepIndex = ORDER_STEPS.findIndex((s) => s.key === order.status);
  const shippingAddr = order.shipping_address as Record<string, string> | null;
  const canCancel = order.status === "pending" || order.status === "confirmed";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <Link
        href="/account"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5A55] hover:text-[#141413]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
      </Link>

      {isSuccess && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#2D5A3C]/25 bg-[#E7F3EC] p-4 text-sm text-[#2D5A3C]">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              Thank you! Your order {order.order_number} has been placed.
            </p>
            <p className="text-xs opacity-90">
              A confirmation has been sent to {order.customer_email}.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#141413]/10 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B45309]">
            Order Summary
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-space-grotesk)] text-2xl sm:text-3xl font-bold text-[#141413]">
            {order.order_number}
          </h1>
          <p className="text-xs text-[#5C5A55] mt-1">
            Placed on{" "}
            {new Date(order.created_at).toLocaleString("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge variant={order.status === "delivered" ? "sage" : "brass"}>
            {order.status.replace(/_/g, " ")}
          </Badge>
          <Badge variant="default">
            {order.payment_method.toUpperCase()} &bull; {order.payment_status}
          </Badge>
          {canCancel && (
            <Button
              variant="outline"
              size="sm"
              disabled={cancelling}
              onClick={handleCancelOrder}
            >
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </Button>
          )}
        </div>
      </div>

      {/* Tracking Timeline */}
      {order.status !== "cancelled" && order.status !== "refunded" && (
        <Card className="p-6">
          <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] flex items-center gap-2 mb-5">
            <Truck className="h-4 w-4 text-[#B45309]" /> Live Order Tracking
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {ORDER_STEPS.map((step, idx) => {
              const completed = activeStepIndex >= idx;
              return (
                <div key={step.key} className="flex flex-col items-start gap-1.5">
                  <div
                    className={`h-2 w-full rounded-full ${
                      completed ? "bg-[#B45309]" : "bg-[#141413]/10"
                    }`}
                  />
                  <span
                    className={`text-[11px] font-medium ${
                      completed ? "text-[#141413]" : "text-[#5C5A55]"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {shippingUpdates.length > 0 && (
            <div className="mt-6 border-t border-[#141413]/10 pt-4 space-y-3">
              {shippingUpdates.map((upd) => (
                <div key={upd.id} className="flex items-start justify-between gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-[#141413]">
                      {upd.status} {upd.location ? `— ${upd.location}` : ""}
                    </p>
                    {upd.description && (
                      <p className="text-[#5C5A55]">{upd.description}</p>
                    )}
                    {upd.tracking_number && (
                      <p className="text-[#B45309] mt-0.5">
                        {upd.courier_name || "Courier"} AWB: {upd.tracking_number}
                      </p>
                    )}
                  </div>
                  <span className="text-[#5C5A55] whitespace-nowrap">
                    {new Date(upd.event_time).toLocaleString("en-IN", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          <Card className="p-6 space-y-4">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] flex items-center gap-2">
              <Package className="h-4 w-4 text-[#B45309]" /> Items ({items.length})
            </h2>
            <div className="divide-y divide-[#141413]/10">
              {items.map((item) => {
                const snap = item.customization_snapshot as Record<string, unknown> | null;
                return (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0 flex justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-semibold text-sm text-[#141413]">
                        {item.product_name}
                      </p>
                      <p className="text-xs text-[#5C5A55]">
                        {item.variant_title} &bull; SKU: {item.sku} &bull; Qty:{" "}
                        {item.quantity}
                      </p>
                      {snap && Object.keys(snap).length > 0 && (
                        <p className="text-[11px] text-[#B45309] inline-flex items-center gap-1">
                          <Sparkles className="h-3 w-3" /> Customized frame configuration
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-bold text-[#141413]">
                      {formatINR(item.total_price)}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Payment History */}
          <Card className="p-6 space-y-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#B45309]" /> Payment History
            </h2>
            {payments.length === 0 ? (
              <p className="text-xs text-[#5C5A55]">
                {order.payment_method === "cod"
                  ? "Cash on Delivery selected. Payment will be collected upon delivery."
                  : "Awaiting payment confirmation."}
              </p>
            ) : (
              <div className="space-y-2">
                {payments.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FAF8F5] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#141413]">
                        {pay.provider.toUpperCase()} &bull; {pay.status.toUpperCase()}
                      </p>
                      {pay.razorpay_payment_id && (
                        <p className="text-[#5C5A55]">
                          Payment ID: {pay.razorpay_payment_id}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-[#141413]">
                      {formatINR(pay.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Address & Totals */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-6 space-y-3">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#B45309]" /> Delivery Address
            </h2>
            {shippingAddr ? (
              <div className="text-xs text-[#5C5A55] space-y-1">
                <p className="font-semibold text-sm text-[#141413]">
                  {shippingAddr.fullName || shippingAddr.full_name}
                </p>
                <p>{shippingAddr.addressLine1 || shippingAddr.address_line_1}</p>
                {(shippingAddr.addressLine2 || shippingAddr.address_line_2) && (
                  <p>{shippingAddr.addressLine2 || shippingAddr.address_line_2}</p>
                )}
                <p>
                  {shippingAddr.city}, {shippingAddr.state} - {shippingAddr.pincode}
                </p>
                <p>Phone: {shippingAddr.phone || order.customer_phone}</p>
              </div>
            ) : (
              <p className="text-xs text-[#5C5A55]">Address on file</p>
            )}
          </Card>

          <Card className="p-6 space-y-2.5 text-sm">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-[#141413] mb-2">
              Price Breakdown
            </h2>
            <div className="flex justify-between text-[#5C5A55]">
              <span>Subtotal</span>
              <span className="text-[#141413]">{formatINR(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-[#2D5A3C]">
                <span>Discount ({order.coupon_code})</span>
                <span>-{formatINR(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#5C5A55]">
              <span>Shipping</span>
              <span className="text-[#141413]">
                {order.shipping_amount === 0
                  ? "FREE"
                  : formatINR(order.shipping_amount)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#5C5A55]">
              <span>Included GST</span>
              <span>{formatINR(order.gst_amount)}</span>
            </div>
            <div className="flex justify-between border-t border-[#141413]/10 pt-3 text-base font-bold text-[#141413]">
              <span>Total</span>
              <span>{formatINR(order.total_amount)}</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[#5C5A55]">
          Loading order...
        </div>
      }
    >
      <OrderDetailsContent />
    </Suspense>
  );
}
