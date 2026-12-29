import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifyHmacSha256Hex } from "@/lib/security/sanitize";
import { syncOrderToFirestore } from "@/lib/firebase/admin";
import type { Json } from "@/types/database";

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "webhook");
  if (!rl.success) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");

  if (!webhookSecret || !signature) {
    return NextResponse.json(
      { error: "Webhook secret or signature missing" },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  if (!verifyHmacSha256Hex(rawBody, signature, webhookSecret)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 401 }
    );
  }

  let event: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          method?: string;
          error_code?: string;
          error_description?: string;
        };
      };
    };
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const db = createAdminClient();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const paymentEntity = event.payload?.payment?.entity;
  const razorpayOrderId = paymentEntity?.order_id;
  const razorpayPaymentId = paymentEntity?.id;

  if (!razorpayOrderId || !razorpayPaymentId) {
    return NextResponse.json({ received: true, ignored: true });
  }

  const { data: order } = await db
    .from("orders")
    .select("*")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ received: true, orderFound: false });
  }

  if (event.event === "payment.captured") {
    // Idempotency check
    if (order.payment_status === "paid") {
      return NextResponse.json({ received: true, idempotent: true });
    }

    await db
      .from("orders")
      .update({
        payment_status: "paid",
        status: order.status === "pending" ? "confirmed" : order.status,
      })
      .eq("id", order.id);

    await db.from("payments").upsert(
      {
        order_id: order.id,
        user_id: order.user_id,
        provider: "razorpay",
        razorpay_order_id: razorpayOrderId,
        razorpay_payment_id: razorpayPaymentId,
        amount: Number(order.total_amount),
        currency: paymentEntity.currency || "INR",
        status: "captured",
        method: paymentEntity.method ?? null,
        raw_payload: event as unknown as Json,
      },
      { onConflict: "razorpay_payment_id" }
    );

    await db.from("shipping_updates").insert({
      order_id: order.id,
      status: "Confirmed",
      description: `Payment captured via webhook (${razorpayPaymentId}).`,
    });

    await syncOrderToFirestore({
      orderId: order.id,
      orderNumber: order.order_number,
      userId: order.user_id,
      status: "confirmed",
      paymentStatus: "paid",
    }).catch(() => {});
  } else if (event.event === "payment.failed") {
    if (order.payment_status !== "paid") {
      await db
        .from("orders")
        .update({ payment_status: "failed" })
        .eq("id", order.id);

      await db.from("payments").upsert(
        {
          order_id: order.id,
          user_id: order.user_id,
          provider: "razorpay",
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          amount: Number(order.total_amount),
          currency: paymentEntity.currency || "INR",
          status: "failed",
          method: paymentEntity.method ?? null,
          error_code: paymentEntity.error_code ?? null,
          error_description: paymentEntity.error_description ?? null,
          raw_payload: event as unknown as Json,
        },
        { onConflict: "razorpay_payment_id" }
      );

      await syncOrderToFirestore({
        orderId: order.id,
        orderNumber: order.order_number,
        userId: order.user_id,
        status: order.status,
        paymentStatus: "failed",
      }).catch(() => {});
    }
  } else if (event.event === "refund.processed") {
    await db
      .from("orders")
      .update({ payment_status: "refunded", status: "refunded" })
      .eq("id", order.id);

    await db
      .from("payments")
      .update({ status: "refunded" })
      .eq("razorpay_payment_id", razorpayPaymentId);

    await syncOrderToFirestore({
      orderId: order.id,
      orderNumber: order.order_number,
      userId: order.user_id,
      status: "refunded",
      paymentStatus: "refunded",
    }).catch(() => {});
  }

  return NextResponse.json({ received: true });
}
