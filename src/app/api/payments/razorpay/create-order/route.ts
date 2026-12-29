import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { parseWithSchema, uuidSchema } from "@/lib/security/validation";

const createRazorpayOrderSchema = z.object({
  orderId: uuidSchema,
});

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "payment");
  if (!rl.success) {
    return NextResponse.json(
      { error: "Too many payment attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseWithSchema(createRazorpayOrderSchema, body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid orderId" }, { status: 400 });
  }

  const db = createAdminClient() ?? (await createClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: order, error } = await db
    .from("orders")
    .select("id, order_number, user_id, total_amount, currency, payment_status, razorpay_order_id")
    .eq("id", parsed.data.orderId)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.payment_status === "paid") {
    return NextResponse.json(
      { error: "Order is already paid." },
      { status: 409 }
    );
  }

  const amountPaise = Math.round(Number(order.total_amount) * 100);
  if (amountPaise <= 0) {
    return NextResponse.json({ error: "Invalid order amount" }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json({
      demoMode: true,
      razorpayOrderId: order.razorpay_order_id || `order_demo_${order.id.slice(0, 12)}`,
      amount: amountPaise,
      currency: order.currency || "INR",
      keyId: null,
    });
  }

  try {
    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const rzpOrder = await razorpay.orders.create({
      amount: amountPaise,
      currency: order.currency || "INR",
      receipt: order.order_number,
      notes: {
        orderId: order.id,
        orderNumber: order.order_number,
      },
    });

    await db
      .from("orders")
      .update({ razorpay_order_id: rzpOrder.id })
      .eq("id", order.id);

    await db.from("payments").insert({
      order_id: order.id,
      user_id: order.user_id,
      provider: "razorpay",
      razorpay_order_id: rzpOrder.id,
      amount: Number(order.total_amount),
      currency: order.currency || "INR",
      status: "created",
    });

    return NextResponse.json({
      razorpayOrderId: rzpOrder.id,
      amount: amountPaise,
      currency: rzpOrder.currency,
      keyId,
    });
  } catch (err) {
    console.error("Razorpay create-order error:", err);
    return NextResponse.json(
      { error: "Failed to create Razorpay order" },
      { status: 502 }
    );
  }
}
