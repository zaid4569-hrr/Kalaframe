import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOptionalUser, handleAuthError, requireUser } from "@/lib/security/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeObject } from "@/lib/security/sanitize";
import {
  addressSchema,
  indianPhoneSchema,
  parseWithSchema,
  uuidSchema,
} from "@/lib/security/validation";
import {
  calculateOrderPricing,
  type CouponRecord,
  type PricedLineItem,
} from "@/lib/pricing/calculator";
import { syncInventoryToFirestore, syncOrderToFirestore } from "@/lib/firebase/admin";
import { FALLBACK_PRODUCTS } from "@/data/catalog-fallback";
import type { Json } from "@/types/database";

const orderLineSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema,
  quantity: z.number().int().min(1).max(20),
  customization: z.record(z.unknown()).optional(),
});

const createOrderRequestSchema = z.object({
  addressId: uuidSchema.optional(),
  customerEmail: z.string().trim().email().max(254).toLowerCase(),
  customerPhone: indianPhoneSchema,
  shippingAddress: addressSchema,
  billingAddress: z.record(z.unknown()).optional(),
  paymentMethod: z.enum(["razorpay", "cod"]),
  shippingMethod: z.enum(["standard", "express"]).default("standard"),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/)
    .optional(),
  customerNote: z.string().trim().max(300).optional(),
  saveAddress: z.boolean().optional().default(false),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
  items: z.array(orderLineSchema).min(1).max(30),
});

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `KF-${year}-${rand}`;
}

export async function GET(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ orders: [] });
    }

    const { data: orders, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", auth.userId)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
    }

    return NextResponse.json({ orders: orders ?? [] });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "checkout");
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a moment." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = sanitizeObject(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = parseWithSchema(createOrderRequestSchema, rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your shipping and contact details.", details: parsed.errors },
      { status: 400 }
    );
  }

  const payload = parsed.data;
  const auth = await getOptionalUser();
  const adminDb = createAdminClient();
  const serverDb = await createClient();
  const db = adminDb ?? serverDb;

  if (!db) {
    return NextResponse.json(
      { error: "Order service is currently unconfigured." },
      { status: 503 }
    );
  }

  // 1. Resolve authoritative product, variant, price, and stock
  const pricedItems: PricedLineItem[] = [];
  const orderItemsMeta: Array<{
    productId: string;
    variantId: string;
    productName: string;
    variantTitle: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    gstRate: number;
    customizationSnapshot: Json;
    availableQty: number | null;
    reservedQty: number;
    lowStockThreshold: number;
  }> = [];

  for (const item of payload.items) {
    let productName = "";
    let variantTitle = "";
    let sku = "";
    let unitPrice = 0;
    let gstRate = 18;
    let availableQty: number | null = null;
    let reservedQty = 0;
    let lowStockThreshold = 5;

    const { data: variantRow } = await db
      .from("product_variants")
      .select("id, product_id, title, sku, price, is_active")
      .eq("id", item.variantId)
      .eq("product_id", item.productId)
      .maybeSingle();

    if (variantRow && variantRow.is_active) {
      const { data: productRow } = await db
        .from("products")
        .select("id, name, gst_rate, is_active")
        .eq("id", item.productId)
        .maybeSingle();

      if (!productRow || !productRow.is_active) {
        return NextResponse.json(
          { error: "One or more selected products are no longer available." },
          { status: 400 }
        );
      }

      productName = productRow.name;
      variantTitle = variantRow.title;
      sku = variantRow.sku;
      unitPrice = Number(variantRow.price);
      gstRate = Number(productRow.gst_rate ?? 18);

      const { data: invRow } = await db
        .from("inventory")
        .select("quantity_available, quantity_reserved, low_stock_threshold")
        .eq("variant_id", variantRow.id)
        .maybeSingle();

      if (invRow) {
        availableQty = invRow.quantity_available;
        reservedQty = invRow.quantity_reserved;
        lowStockThreshold = invRow.low_stock_threshold;
        const sellable = invRow.quantity_available - invRow.quantity_reserved;
        if (sellable < item.quantity) {
          return NextResponse.json(
            {
              error: `Insufficient stock for ${productName} (${variantTitle}). Only ${Math.max(
                0,
                sellable
              )} left.`,
            },
            { status: 409 }
          );
        }
      }
    } else {
      // Fallback catalog check
      const fbProduct = FALLBACK_PRODUCTS.find((p) => p.id === item.productId);
      const fbVariant = fbProduct?.variants.find((v) => v.id === item.variantId);
      if (!fbProduct || !fbVariant) {
        return NextResponse.json(
          { error: "Invalid product or variant in cart." },
          { status: 400 }
        );
      }
      productName = fbProduct.name;
      variantTitle = fbVariant.title;
      sku = fbVariant.sku;
      unitPrice = fbVariant.price;
      gstRate = fbProduct.gst_rate;
    }

    const customizationFeeInr =
      typeof item.customization?.customizationFeeInr === "number" &&
      item.customization.customizationFeeInr >= 0 &&
      item.customization.customizationFeeInr <= 5000
        ? item.customization.customizationFeeInr
        : 0;

    pricedItems.push({
      productId: item.productId,
      variantId: item.variantId,
      title: productName,
      quantity: item.quantity,
      unitPriceInr: unitPrice,
      customizationFeeInr,
      gstRatePercent: gstRate,
    });

    orderItemsMeta.push({
      productId: item.productId,
      variantId: item.variantId,
      productName,
      variantTitle,
      sku,
      quantity: item.quantity,
      unitPrice: unitPrice + customizationFeeInr,
      gstRate,
      customizationSnapshot: (item.customization ?? {}) as Json,
      availableQty,
      reservedQty,
      lowStockThreshold,
    });
  }

  // 2. Resolve coupon from DB
  let couponRecord: CouponRecord | null = null;
  let couponId: string | null = null;

  if (payload.couponCode) {
    const { data: couponRow } = await db
      .from("coupons")
      .select("*")
      .eq("code", payload.couponCode)
      .maybeSingle();

    if (couponRow) {
      couponId = couponRow.id;
      couponRecord = {
        code: couponRow.code,
        discountType:
          couponRow.discount_type === "fixed" ? "fixed_amount" : "percentage",
        discountValue: Number(couponRow.discount_value),
        minOrderAmountInr: Number(couponRow.min_order_amount ?? 0),
        maxDiscountInr:
          couponRow.max_discount_amount !== null
            ? Number(couponRow.max_discount_amount)
            : null,
        isActive: Boolean(couponRow.is_active),
        startsAt: couponRow.starts_at,
        expiresAt: couponRow.expires_at,
        usageLimit: couponRow.usage_limit,
        usedCount: couponRow.used_count,
      };
    }
  }

  // 3. Authoritative pricing calculation
  const pricing = calculateOrderPricing({
    items: pricedItems,
    coupon: couponRecord,
    shippingMethod: payload.shippingMethod,
    paymentMethod: payload.paymentMethod,
    destinationState: payload.shippingAddress.state,
  });

  // 4. Create Order
  const orderNumber = generateOrderNumber();
  const initialStatus = payload.paymentMethod === "cod" ? "confirmed" : "pending";

  const { data: createdOrder, error: orderErr } = await db
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: auth?.userId ?? null,
      customer_email: payload.customerEmail,
      customer_phone: payload.customerPhone,
      status: initialStatus,
      payment_status: "pending",
      payment_method: payload.paymentMethod,
      currency: "INR",
      subtotal: pricing.subtotalInr + pricing.customizationTotalInr,
      discount_amount: pricing.discountInr,
      gst_amount: pricing.gstTotalInr,
      shipping_amount: pricing.shippingInr + pricing.codFeeInr,
      total_amount: pricing.totalInr,
      coupon_id: pricing.appliedCouponCode ? couponId : null,
      coupon_code: pricing.appliedCouponCode,
      shipping_address: payload.shippingAddress as unknown as Json,
      billing_address: (payload.billingAddress ?? payload.shippingAddress) as unknown as Json,
      notes: payload.customerNote ?? null,
    })
    .select("*")
    .single();

  if (orderErr || !createdOrder) {
    return NextResponse.json(
      { error: "Failed to create order. Please try again." },
      { status: 500 }
    );
  }

  // 5. Insert Order Items
  await db.from("order_items").insert(
    orderItemsMeta.map((m) => ({
      order_id: createdOrder.id,
      product_id: m.productId,
      variant_id: m.variantId,
      product_name: m.productName,
      variant_title: m.variantTitle,
      sku: m.sku,
      quantity: m.quantity,
      unit_price: m.unitPrice,
      gst_rate: m.gstRate,
      total_price: m.unitPrice * m.quantity,
      customization_snapshot: m.customizationSnapshot,
    }))
  );

  // 6. Insert initial shipping update
  await db.from("shipping_updates").insert({
    order_id: createdOrder.id,
    status: initialStatus === "confirmed" ? "Confirmed" : "Order Placed",
    description:
      payload.paymentMethod === "cod"
        ? "COD order confirmed and queued for studio crafting."
        : "Order created. Awaiting Razorpay payment confirmation.",
  });

  // 7. Reserve / decrement inventory
  for (const m of orderItemsMeta) {
    if (m.availableQty !== null) {
      const nextAvailable = Math.max(0, m.availableQty - m.quantity);
      await db
        .from("inventory")
        .update({ quantity_available: nextAvailable })
        .eq("variant_id", m.variantId);

      syncInventoryToFirestore({
        variantId: m.variantId,
        quantityAvailable: nextAvailable,
        lowStockThreshold: m.lowStockThreshold,
      }).catch(() => {});
    }
  }

  // 8. Save address for authenticated user if requested
  if (auth && payload.saveAddress && !payload.addressId) {
    await db.from("addresses").insert({
      user_id: auth.userId,
      label: payload.shippingAddress.label,
      full_name: payload.shippingAddress.fullName,
      phone: payload.shippingAddress.phone,
      address_line_1: payload.shippingAddress.addressLine1,
      address_line_2: payload.shippingAddress.addressLine2 || null,
      landmark: payload.shippingAddress.landmark || null,
      city: payload.shippingAddress.city,
      state: payload.shippingAddress.state,
      pincode: payload.shippingAddress.pincode,
      country: "India",
      is_default: payload.shippingAddress.isDefault,
    });
  }

  // 9. Clear user's server cart if COD
  if (auth && payload.paymentMethod === "cod") {
    const { data: cartRow } = await db
      .from("carts")
      .select("id")
      .eq("user_id", auth.userId)
      .maybeSingle();
    if (cartRow?.id) {
      await db.from("cart_items").delete().eq("cart_id", cartRow.id);
    }
  }

  // 10. Real-time Firestore sync
  syncOrderToFirestore({
    orderId: createdOrder.id,
    orderNumber: createdOrder.order_number,
    userId: createdOrder.user_id,
    status: createdOrder.status,
    paymentStatus: createdOrder.payment_status,
  }).catch(() => {});

  return NextResponse.json(
    {
      order: createdOrder,
      pricing,
    },
    { status: 201 }
  );
}
