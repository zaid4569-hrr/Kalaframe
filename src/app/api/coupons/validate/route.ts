import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { applyCouponSchema, parseWithSchema } from "@/lib/security/validation";
import {
  validateCouponEligibility,
  type CouponRecord,
} from "@/lib/pricing/calculator";

const FALLBACK_COUPONS: CouponRecord[] = [
  {
    code: "KALA10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmountInr: 799,
    maxDiscountInr: 500,
    isActive: true,
  },
  {
    code: "FRAME250",
    discountType: "fixed_amount",
    discountValue: 250,
    minOrderAmountInr: 1999,
    maxDiscountInr: 250,
    isActive: true,
  },
  {
    code: "FREESHIP",
    discountType: "free_shipping",
    discountValue: 0,
    minOrderAmountInr: 499,
    isActive: true,
  },
  {
    code: "GARAGE15",
    discountType: "percentage",
    discountValue: 15,
    minOrderAmountInr: 2499,
    maxDiscountInr: 750,
    isActive: true,
  },
];

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "checkout");
  if (!rl.success) {
    return NextResponse.json(
      { valid: false, error: "Too many coupon attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ valid: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parseWithSchema(applyCouponSchema, body);
  if (!parsed.success) {
    return NextResponse.json(
      { valid: false, error: "Invalid coupon code format" },
      { status: 400 }
    );
  }

  const code = parsed.data.code.toUpperCase();
  const subtotalInr = parsed.data.subtotalInr ?? 0;

  let coupon: CouponRecord | null = null;

  const supabase = await createClient();
  if (supabase) {
    const { data } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (data) {
      coupon = {
        code: data.code,
        discountType:
          data.discount_type === "fixed" ? "fixed_amount" : "percentage",
        discountValue: Number(data.discount_value),
        minOrderAmountInr: Number(data.min_order_amount ?? 0),
        maxDiscountInr:
          data.max_discount_amount !== null
            ? Number(data.max_discount_amount)
            : null,
        isActive: Boolean(data.is_active),
        startsAt: data.starts_at,
        expiresAt: data.expires_at,
        usageLimit: data.usage_limit,
        usedCount: data.used_count,
      };
    }
  }

  if (!coupon) {
    coupon = FALLBACK_COUPONS.find((c) => c.code === code) ?? null;
  }

  if (!coupon) {
    return NextResponse.json(
      { valid: false, error: "Coupon code not found." },
      { status: 404 }
    );
  }

  const check = validateCouponEligibility(coupon, subtotalInr);
  if (!check.valid) {
    return NextResponse.json(
      { valid: false, error: check.reason || "Coupon is not eligible." },
      { status: 400 }
    );
  }

  return NextResponse.json({ valid: true, coupon });
}
