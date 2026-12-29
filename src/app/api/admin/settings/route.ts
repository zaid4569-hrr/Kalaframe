import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { parseBody } from '@/lib/security/validation';
import { createAdminClient } from '@/lib/supabase/admin';
import { FALLBACK_STORE_SETTINGS } from '@/data/catalog-fallback';
import type { Json } from '@/types/database';

export const dynamic = 'force-dynamic';

const settingsPayloadSchema = z.object({
  brand: z
    .object({
      name: z.string().trim().min(2).max(100),
      tagline: z.string().trim().max(200),
      logoUrl: z.string().trim().max(500).optional(),
    })
    .optional(),
  contact: z
    .object({
      email: z.string().trim().email(),
      phone: z.string().trim().min(8).max(20),
      whatsapp: z.string().trim().min(8).max(20),
      studioAddress: z.string().trim().max(300),
    })
    .optional(),
  shipping: z
    .object({
      freeShippingThreshold: z.number().min(0).max(50_000),
      flatRate: z.number().min(0).max(5_000),
      expressRate: z.number().min(0).max(5_000),
      estimatedDispatchDays: z.string().trim().max(100),
    })
    .optional(),
  tax: z
    .object({
      gstIncluded: z.boolean(),
      defaultGstRate: z.number().min(0).max(28),
      gstin: z.string().trim().max(20).optional(),
    })
    .optional(),
  payments: z
    .object({
      razorpayEnabled: z.boolean(),
      codEnabled: z.boolean(),
      codFeeInr: z.number().min(0).max(1_000),
    })
    .optional(),
  social: z
    .object({
      instagram: z.string().trim().max(300).optional(),
      youtube: z.string().trim().max(300).optional(),
      pinterest: z.string().trim().max(300).optional(),
    })
    .optional(),
  seo: z
    .object({
      defaultTitle: z.string().trim().max(120).optional(),
      defaultDescription: z.string().trim().max(320).optional(),
      ogImageUrl: z.string().trim().max(500).optional(),
    })
    .optional(),
});

const DEFAULT_EXTENDED_SETTINGS = {
  ...FALLBACK_STORE_SETTINGS,
  brand: {
    ...FALLBACK_STORE_SETTINGS.brand,
    logoUrl: '/images/logo.svg',
  },
  tax: {
    ...FALLBACK_STORE_SETTINGS.tax,
    gstin: '29AABCK1234F1Z5',
  },
  payments: {
    razorpayEnabled: true,
    codEnabled: true,
    codFeeInr: 49,
  },
  social: {
    instagram: 'https://instagram.com/kalaframe.in',
    youtube: 'https://youtube.com/@kalaframe',
    pinterest: 'https://pinterest.com/kalaframe',
  },
  seo: {
    defaultTitle: 'KalaFrame — Custom Photo Frames, Car Enthusiast Art & Home Decor',
    defaultDescription:
      'Handcrafted custom photo frames, Porsche & supercar collector wall art, solid Indian teak frames, and personalized gifts.',
    ogImageUrl: '/images/og-default.jpg',
  },
};

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({
        source: 'fallback',
        settings: DEFAULT_EXTENDED_SETTINGS,
      });
    }

    const { data, error } = await adminDb
      .from('store_settings')
      .select('key, value');

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const merged: Record<string, unknown> = { ...DEFAULT_EXTENDED_SETTINGS };
    for (const row of data ?? []) {
      merged[row.key] = row.value;
    }

    return NextResponse.json({ source: 'supabase', settings: merged });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(settingsPayloadSchema, body);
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

    const entries = Object.entries(parsed.data).filter(
      ([, v]) => v !== undefined
    );

    for (const [key, value] of entries) {
      const { error } = await adminDb.from('store_settings').upsert(
        {
          key,
          value: value as Json,
          is_public: key !== 'payments',
          updated_by: admin.userId,
        },
        { onConflict: 'key' }
      );

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAuthError(error);
  }
}
