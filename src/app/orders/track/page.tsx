"use client";

import React, { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, PackageSearch, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default function TrackOrderPage() {
  const router = useRouter();
  const [orderId, setOrderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = orderId.trim();
    if (!trimmed) {
      setError("Please enter your Order ID.");
      return;
    }

    if (!UUID_REGEX.test(trimmed)) {
      setError(
        "Please enter a valid Order ID (e.g., 550e8400-e29b-41d4-a716-446655440000)."
      );
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(trimmed)}`);
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        setError(
          json.error ||
            "Order not found. Please check your Order ID or sign in to view your orders."
        );
        return;
      }
      router.push(`/orders/${encodeURIComponent(trimmed)}`);
    } catch {
      setError("Unable to look up order right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EFE9] text-[#B45309]">
          <PackageSearch className="h-7 w-7" />
        </div>
        <h1 className="font-[family-name:var(--font-space-grotesk)] text-3xl font-bold text-[#141413]">
          Track Your KalaFrame Order
        </h1>
        <p className="mt-2 text-sm text-[#5C5A55]">
          Enter the Order ID from your confirmation email or SMS to view live
          crafting and shipping updates.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="order-id-input"
              className="block text-sm font-medium text-[#141413] mb-1.5"
            >
              Order ID
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5A55]" />
              <input
                id="order-id-input"
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Paste your Order ID (UUID)"
                className="w-full rounded-xl border border-[#141413]/15 bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm text-[#141413] placeholder:text-[#5C5A55]/60 focus:border-[#B45309] focus:outline-none"
                autoComplete="off"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#B91C1C]/10 px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="brass"
            size="lg"
            className="w-full"
            disabled={loading}
          >
            {loading ? "Looking up order..." : "Track Order"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-6 border-t border-[#141413]/10 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#5C5A55]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#2D5A3C]" />
            <span>Signed in? View all your orders in your account.</span>
          </div>
          <Link
            href="/account?tab=orders"
            className="font-semibold text-[#B45309] hover:underline"
          >
            Go to My Orders →
          </Link>
        </div>
      </Card>
    </div>
  );
}
