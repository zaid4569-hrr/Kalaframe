import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { handleAuthError, requireUser } from "@/lib/security/auth-guard";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { sanitizeObject } from "@/lib/security/sanitize";
import {
  addressSchema,
  parseWithSchema,
  updateAddressSchema,
  uuidSchema,
} from "@/lib/security/validation";
import { z } from "zod";

export async function GET(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({
        user: { id: auth.userId, email: auth.email },
        addresses: [],
      });
    }

    const [{ data: profile }, { data: addresses }] = await Promise.all([
      supabase
        .from("profiles")
        .select("full_name, email, phone")
        .eq("id", auth.userId)
        .maybeSingle(),
      supabase
        .from("addresses")
        .select("*")
        .eq("user_id", auth.userId)
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    return NextResponse.json({
      user: {
        id: auth.userId,
        email: profile?.email || auth.email,
        fullName: profile?.full_name || auth.user.user_metadata?.full_name,
        phone: profile?.phone || auth.user.user_metadata?.phone,
      },
      addresses: addresses ?? [],
    });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function POST(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const raw = sanitizeObject(await request.json());
    const parsed = parseWithSchema(addressSchema, raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid address details", details: parsed.errors },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    if (parsed.data.isDefault) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", auth.userId);
    }

    const { data: address, error } = await supabase
      .from("addresses")
      .insert({
        user_id: auth.userId,
        label: parsed.data.label,
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        address_line_1: parsed.data.addressLine1,
        address_line_2: parsed.data.addressLine2 || null,
        landmark: parsed.data.landmark || null,
        city: parsed.data.city,
        state: parsed.data.state,
        pincode: parsed.data.pincode,
        country: parsed.data.country,
        is_default: parsed.data.isDefault,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to save address" }, { status: 500 });
    }

    return NextResponse.json({ address }, { status: 201 });
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function PATCH(request: NextRequest) {
  const rl = await checkRateLimit(getClientIp(request), "api");
  if (!rl.success) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  try {
    const auth = await requireUser();
    const raw = sanitizeObject(await request.json());
    const parsed = parseWithSchema(updateAddressSchema, raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid address update" }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    if (parsed.data.isDefault) {
      await supabase
        .from("addresses")
        .update({ is_default: false })
        .eq("user_id", auth.userId);
    }

    const { data: address, error } = await supabase
      .from("addresses")
      .update({
        ...(parsed.data.label !== undefined ? { label: parsed.data.label } : {}),
        ...(parsed.data.fullName !== undefined ? { full_name: parsed.data.fullName } : {}),
        ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
        ...(parsed.data.addressLine1 !== undefined
          ? { address_line_1: parsed.data.addressLine1 }
          : {}),
        ...(parsed.data.city !== undefined ? { city: parsed.data.city } : {}),
        ...(parsed.data.state !== undefined ? { state: parsed.data.state } : {}),
        ...(parsed.data.pincode !== undefined ? { pincode: parsed.data.pincode } : {}),
        ...(parsed.data.isDefault !== undefined ? { is_default: parsed.data.isDefault } : {}),
      })
      .eq("id", parsed.data.id)
      .eq("user_id", auth.userId)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to update address" }, { status: 500 });
    }

    return NextResponse.json({ address });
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
    const parsed = parseWithSchema(z.object({ id: uuidSchema }), body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid address id" }, { status: 400 });
    }

    const supabase = await createClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    }

    await supabase
      .from("addresses")
      .delete()
      .eq("id", parsed.data.id)
      .eq("user_id", auth.userId);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleAuthError(err);
  }
}
