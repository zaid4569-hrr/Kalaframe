import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { parseBody } from '@/lib/security/validation';
import type { BannerRow } from '@/types/database';
import { createAdminClient } from '@/lib/supabase/admin';
import { FALLBACK_BANNERS, FALLBACK_PRODUCTS } from '@/data/catalog-fallback';

export const dynamic = 'force-dynamic';

const bannerCreateSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subtitle: z.string().trim().max(240).optional().nullable(),
  badgeText: z.string().trim().max(60).optional().nullable(),
  ctaLabel: z.string().trim().max(60).optional().nullable(),
  ctaHref: z.string().trim().max(200).optional().nullable(),
  placement: z.enum(['hero', 'promo_strip', 'category_banner', 'announcement']),
  isActive: z.boolean().default(true),
});

const bannerPatchSchema = z.object({
  id: z.string().uuid(),
  isActive: z.boolean().optional(),
  title: z.string().trim().min(2).max(120).optional(),
});

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({
        source: 'fallback',
        banners: FALLBACK_BANNERS,
        featuredProducts: FALLBACK_PRODUCTS.map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          is_featured: p.is_featured,
          is_bestseller: p.is_bestseller,
          base_price: p.base_price,
        })),
      });
    }

    const [bannersRes, productsRes] = await Promise.all([
      adminDb.from('banners').select('*').order('sort_order', { ascending: true }),
      adminDb
        .from('products')
        .select('id, name, slug, is_featured, is_bestseller, base_price')
        .eq('is_active', true)
        .order('name', { ascending: true }),
    ]);

    return NextResponse.json({
      source: 'supabase',
      banners: bannersRes.data ?? [],
      featuredProducts: productsRes.data ?? [],
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(bannerCreateSchema, body);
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
      .from('banners')
      .insert({
        title: d.title,
        subtitle: d.subtitle ?? null,
        badge_text: d.badgeText ?? null,
        cta_label: d.ctaLabel ?? null,
        cta_href: d.ctaHref ?? null,
        placement: d.placement,
        is_active: d.isActive,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ banner: data }, { status: 201 });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(bannerPatchSchema, body);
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

    const update: Partial<BannerRow> = {};
    if (parsed.data.isActive !== undefined) update.is_active = parsed.data.isActive;
    if (parsed.data.title !== undefined) update.title = parsed.data.title;

    const { error } = await adminDb
      .from('banners')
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
