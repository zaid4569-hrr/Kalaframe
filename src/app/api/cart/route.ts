import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getOptionalUser } from "@/lib/security/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import {
  addToCartSchema,
  parseWithSchema,
  removeCartItemSchema,
  updateCartItemSchema,
} from "@/lib/security/validation";
import { FALLBACK_PRODUCTS } from "@/data/catalog-fallback";

async function getOrCreateUserCartId(
  supabase: NonNullable<Awaited<ReturnType<typeof createClient>>>,
  userId: string
): Promise<string | null> {
  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();

  if (existing?.id) return existing.id;

  const { data: created } = await supabase
    .from("carts")
    .insert({ user_id: userId, currency: "INR" })
    .select("id")
    .single();

  return created?.id ?? null;
}

export async function GET(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const auth = await getOptionalUser();
  if (!auth) {
    return NextResponse.json({ items: [], authenticated: false });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ items: [], authenticated: true });
  }

  const { data: cart } = await supabase
    .from("carts")
    .select("id, coupon_code")
    .eq("user_id", auth.userId)
    .maybeSingle();

  if (!cart) {
    return NextResponse.json({ items: [], authenticated: true });
  }

  const { data: rawItems } = await supabase
    .from("cart_items")
    .select(
      "id, product_id, variant_id, customization_id, quantity, unit_price, product:products(id, name, slug, gst_rate), variant:product_variants(id, title, sku, price)"
    )
    .eq("cart_id", cart.id);

  const items = (rawItems ?? []).map((row: Record<string, unknown>) => {
    const prod = row.product as Record<string, unknown> | null;
    const variant = row.variant as Record<string, unknown> | null;
    return {
      id: String(row.id),
      productId: String(row.product_id),
      slug: String(prod?.slug ?? ""),
      name: String(prod?.name ?? "KalaFrame Product"),
      variantId: String(row.variant_id),
      variantTitle: String(variant?.title ?? "Standard"),
      sku: String(variant?.sku ?? "KF-STD"),
      imageUrl: "/images/products/cat-photo-frames.svg",
      unitPriceInr: Number(variant?.price ?? row.unit_price ?? 0),
      gstRatePercent: Number(prod?.gst_rate ?? 18),
      quantity: Number(row.quantity ?? 1),
    };
  });

  return NextResponse.json({
    items,
    couponCode: cart.coupon_code,
    authenticated: true,
  });
}

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseWithSchema(addToCartSchema, body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.errors },
      { status: 400 }
    );
  }

  const auth = await getOptionalUser();
  if (!auth) {
    return NextResponse.json({ ok: true, persisted: "client" });
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, persisted: "client" });
  }

  const cartId = await getOrCreateUserCartId(supabase, auth.userId);
  if (!cartId) {
    return NextResponse.json({ error: "Could not initialize cart" }, { status: 500 });
  }

  // Authoritative unit price lookup
  let unitPrice = 0;
  let variantId = parsed.data.variantId;

  if (variantId) {
    const { data: vRow } = await supabase
      .from("product_variants")
      .select("id, price")
      .eq("id", variantId)
      .maybeSingle();
    if (vRow) unitPrice = vRow.price;
  }

  if (!unitPrice) {
    const fb = FALLBACK_PRODUCTS.find((p) => p.id === parsed.data.productId);
    const fbVar =
      fb?.variants.find((v) => v.id === variantId) ?? fb?.variants[0];
    if (fbVar) {
      unitPrice = fbVar.price;
      variantId = fbVar.id;
    }
  }

  if (!variantId || unitPrice <= 0) {
    return NextResponse.json({ error: "Invalid product variant" }, { status: 404 });
  }

  const { data: inserted, error } = await supabase
    .from("cart_items")
    .insert({
      cart_id: cartId,
      product_id: parsed.data.productId,
      variant_id: variantId,
      quantity: parsed.data.quantity,
      unit_price: unitPrice,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to add item to cart" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, itemId: inserted.id, persisted: "server" });
}

export async function PATCH(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseWithSchema(updateCartItemSchema, body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const auth = await getOptionalUser();
  const supabase = await createClient();
  if (!auth || !supabase) {
    return NextResponse.json({ ok: true, persisted: "client" });
  }

  if (parsed.data.quantity === 0) {
    await supabase.from("cart_items").delete().eq("id", parsed.data.cartItemId);
  } else {
    await supabase
      .from("cart_items")
      .update({ quantity: parsed.data.quantity })
      .eq("id", parsed.data.cartItemId);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = parseWithSchema(removeCartItemSchema, body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cartItemId" }, { status: 400 });
  }

  const auth = await getOptionalUser();
  const supabase = await createClient();
  if (!auth || !supabase) {
    return NextResponse.json({ ok: true, persisted: "client" });
  }

  await supabase.from("cart_items").delete().eq("id", parsed.data.cartItemId);
  return NextResponse.json({ ok: true });
}
