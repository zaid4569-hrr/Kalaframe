import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyHmacSha256Hex } from "@/lib/security/sanitize";
import {
  parseWithSchema,
  paymentVerificationSchema,
} from "@/lib/security/validation";
import { syncOrderToFirestore } from "@/lib/firebase/admin";

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "payment");
  if (!rl.success) {
    return NextResponse.json(
      { verified: false, error: "Too many verification attempts." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ verified: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = parseWithSchema(paymentVerificationSchema, body);
  if (!parsed.success) {
    return NextResponse.json(
      { verified: false, error: "Invalid payment verification payload" },
      { status: 400 }
    );
  }

  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    parsed.data;

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return NextResponse.json(
      { verified: false, error: "Razorpay secret is not configured" },
      { status: 503 }
    );
  }

  // 1. Verify HMAC-SHA256 signature
  if (
    !verifyHmacSha256Hex(
      `${razorpay_order_id}|${razorpay_payment_id}`,
      razorpay_signature,
      keySecret
    )
  ) {
    return NextResponse.json(
      { verified: false, error: "Invalid payment signature" },
      { status: 400 }
    );
  }

  const db = createAdminClient() ?? (await createClient());
  if (!db) {
    return NextResponse.json(
      { verified: false, error: "Database unavailable" },
      { status: 503 }
    );
  }

  // 2. Fetch order & verify razorpay_order_id matches
  const { data: order } = await db
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json(
      { verified: false, error: "Order not found" },
      { status: 404 }
    );
  }

  if (order.razorpay_order_id && order.razorpay_order_id !== razorpay_order_id) {
    return NextResponse.json(
      { verified: false, error: "Razorpay order ID mismatch" },
      { status: 400 }
    );
  }

  // 3. Duplicate payment protection (idempotent)
  if (order.payment_status === "paid") {
    return NextResponse.json({
      verified: true,
      duplicate: true,
      orderId: order.id,
      orderNumber: order.order_number,
    });
  }

  const { data: existingPayment } = await db
    .from("payments")
    .select("id, status")
    .eq("razorpay_payment_id", razorpay_payment_id)
    .maybeSingle();

  if (existingPayment?.status === "captured") {
    return NextResponse.json({
      verified: true,
      duplicate: true,
      orderId: order.id,
      orderNumber: order.order_number,
    });
  }

  // 4. Update order & payment status
  await db
    .from("orders")
    .update({
      payment_status: "paid",
      status: order.status === "pending" ? "confirmed" : order.status,
      razorpay_order_id,
    })
    .eq("id", order.id);

  await db.from("payments").upsert(
    {
      order_id: order.id,
      user_id: order.user_id,
      provider: "razorpay",
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: Number(order.total_amount),
      currency: order.currency || "INR",
      status: "captured",
    },
    { onConflict: "razorpay_payment_id" }
  );

  await db.from("shipping_updates").insert({
    order_id: order.id,
    status: "Confirmed",
    description: `Payment verified (${razorpay_payment_id}). Studio crafting queued.`,
  });

  // 5. Clear user's server cart
  if (order.user_id) {
    const { data: cartRow } = await db
      .from("carts")
      .select("id")
      .eq("user_id", order.user_id)
      .maybeSingle();
    if (cartRow?.id) {
      await db.from("cart_items").delete().eq("cart_id", cartRow.id);
    }
  }

  // 6. Real-time Firestore sync
  await syncOrderToFirestore({
    orderId: order.id,
    orderNumber: order.order_number,
    userId: order.user_id,
    status: "confirmed",
    paymentStatus: "paid",
  }).catch(() => {});

  return NextResponse.json({
    verified: true,
    orderId: order.id,
    orderNumber: order.order_number,
  });
}
