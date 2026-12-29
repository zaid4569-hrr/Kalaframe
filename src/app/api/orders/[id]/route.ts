import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { uuidSchema } from "@/lib/security/validation";
import { syncOrderToFirestore } from "@/lib/firebase/admin";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const auth = await getOptionalUser();
  const db = createAdminClient() ?? (await createClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: order, error } = await db
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Enforce ownership when order belongs to a registered user
  if (order.user_id && order.user_id !== auth?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const [{ data: items }, { data: payments }, { data: shippingUpdates }] =
    await Promise.all([
      db.from("order_items").select("*").eq("order_id", order.id),
      db
        .from("payments")
        .select("*")
        .eq("order_id", order.id)
        .order("created_at", { ascending: false }),
      db
        .from("shipping_updates")
        .select("*")
        .eq("order_id", order.id)
        .order("event_time", { ascending: false }),
    ]);

  return NextResponse.json({
    order,
    items: items ?? [],
    payments: payments ?? [],
    shippingUpdates: shippingUpdates ?? [],
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid order ID" }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as { action?: string };
  if (body.action !== "cancel") {
    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  }

  const auth = await getOptionalUser();
  const db = createAdminClient() ?? (await createClient());
  if (!db) {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  const { data: order } = await db
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (order.user_id && order.user_id !== auth?.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  if (order.status !== "pending" && order.status !== "confirmed") {
    return NextResponse.json(
      { error: "Only pending or confirmed orders can be cancelled." },
      { status: 400 }
    );
  }

  const { data: updated, error } = await db
    .from("orders")
    .update({ status: "cancelled" })
    .eq("id", order.id)
    .select("*")
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: "Failed to cancel order" }, { status: 500 });
  }

  await db.from("shipping_updates").insert({
    order_id: order.id,
    status: "Cancelled",
    description: "Order cancelled by customer.",
  });

  syncOrderToFirestore({
    orderId: updated.id,
    orderNumber: updated.order_number,
    userId: updated.user_id,
    status: updated.status,
    paymentStatus: updated.payment_status,
  }).catch(() => {});

  return NextResponse.json({ order: updated });
}
