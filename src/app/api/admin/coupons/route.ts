import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { parseBody } from '@/lib/security/validation';
import type { CouponRow } from '@/types/database';
import { createAdminClient } from '@/lib/supabase/admin';
import { FALLBACK_COUPONS } from '@/data/catalog-fallback';

export const dynamic = 'force-dynamic';

const couponCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,32}$/),
  description: z.string().trim().max(200).optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().min(1).max(100_000),
  minOrderAmountInr: z.number().min(0).max(1_000_000).default(0),
  maxDiscountInr: z.number().min(0).max(100_000).optional().nullable(),
  usageLimit: z.number().int().min(1).max(1_000_000).optional().nullable(),
  perUserLimit: z.number().int().min(1).max(100).default(1),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

const couponPatchSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  discountValue: z.number().min(1).max(100_000).optional(),
  usageLimit: z.number().int().min(1).max(1_000_000).optional().nullable(),
});

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({ source: 'fallback', coupons: FALLBACK_COUPONS });
    }

    const { data, error } = await adminDb
      .from('coupons')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ source: 'supabase', coupons: data ?? [] });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(couponCreateSchema, body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error, details: parsed.issues },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Supabase admin client is not configured' },
        { status: 503 }
      );
    }

    const d = parsed.data;
    const { data, error } = await adminDb
      .from('coupons')
      .insert({
        code: d.code,
        description: d.description ?? null,
        discount_type: d.discountType,
        discount_value: d.discountValue,
        min_order_amount: d.minOrderAmountInr,
        max_discount_amount: d.maxDiscountInr ?? null,
        usage_limit: d.usageLimit ?? null,
        per_user_limit: d.perUserLimit,
        expires_at: d.expiresAt || null,
        is_active: d.isActive,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ coupon: data }, { status: 201 });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(couponPatchSchema, body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error, details: parsed.issues },
        { status: 400 }
      );
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Supabase admin client is not configured' },
        { status: 503 }
      );
    }

    const update: Partial<CouponRow> = {};
    if (parsed.data.isActive !== undefined) update.is_active = parsed.data.isActive;
    if (parsed.data.discountValue !== undefined)
      update.discount_value = parsed.data.discountValue;
    if (parsed.data.usageLimit !== undefined)
      update.usage_limit = parsed.data.usageLimit;

    const { error } = await adminDb
      .from('coupons')
      .update(update)
      .eq('id', parsed.data.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id || !z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: 'Valid coupon id is required' }, { status: 400 });
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Supabase admin client is not configured' },
        { status: 503 }
      );
    }

    const { error } = await adminDb.from('coupons').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAuthError(error);
  }
}
