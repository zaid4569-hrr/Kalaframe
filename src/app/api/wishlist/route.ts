import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getOptionalUser, handleAuthError, requireUser } from "@/lib/security/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { parseWithSchema, uuidSchema } from "@/lib/security/validation";
import { FALLBACK_PRODUCTS } from "@/data/catalog-fallback";
import { z } from "zod";

const wishlistToggleSchema = z.object({
  productId: uuidSchema,
  variantId: uuidSchema.optional(),
});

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

  const { data: rows } = await supabase
    .from("wishlists")
    .select("id, product_id, variant_id, created_at")
    .eq("user_id", auth.userId)
    .order("created_at", { ascending: false });

  const items = (rows ?? []).map((row) => ({
    ...row,
    product: FALLBACK_PRODUCTS.find((p) => p.id === row.product_id) ?? null,
  }));

  return NextResponse.json({ items, authenticated: true });
}

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const body = await request.json();
    const parsed = parseWithSchema(wishlistToggleSchema, body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ ok: true });
    }

    await supabase.from("wishlists").upsert(
      {
        user_id: auth.userId,
        product_id: parsed.data.productId,
        variant_id: parsed.data.variantId ?? null,
      },
      { onConflict: "user_id,product_id" }
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function DELETE(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const body = await request.json();
    const parsed = parseWithSchema(wishlistToggleSchema, body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
    }

    const supabase = await createClient();
    if (supabase) {
      await supabase
        .from("wishlists")
        .delete()
        .eq("user_id", auth.userId)
        .eq("product_id", parsed.data.productId);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
