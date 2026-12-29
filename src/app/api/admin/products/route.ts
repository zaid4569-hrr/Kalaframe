import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { adminProductSchema, parseBody } from '@/lib/security/validation';
import type { InventoryRow, ProductRow, ProductVariantRow } from '@/types/database';
import { createAdminClient } from '@/lib/supabase/admin';
import { syncInventoryToFirestore } from '@/lib/firebase/admin';
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from '@/data/catalog-fallback';

export const dynamic = 'force-dynamic';

const adminProductPatchSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3).max(160).optional(),
  slug: z.string().trim().min(2).max(160).optional(),
  categoryId: z.string().uuid().optional().nullable(),
  shortDescription: z.string().trim().max(300).optional().nullable(),
  description: z.string().trim().min(5).max(10000).optional(),
  basePriceInr: z.number().min(1).max(500_000).optional(),
  compareAtPriceInr: z.number().min(1).max(500_000).optional().nullable(),
  isCustomizable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isActive: z.boolean().optional(),
  gstRatePercent: z.number().min(0).max(28).optional(),
  variantId: z.string().uuid().optional(),
  sku: z.string().trim().min(2).max(64).optional(),
  variantPriceInr: z.number().min(1).max(500_000).optional(),
  stockQuantity: z.number().int().min(0).max(100_000).optional(),
  lowStockThreshold: z.number().int().min(0).max(1000).optional(),
});

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({
        source: 'fallback',
        products: FALLBACK_PRODUCTS,
        categories: FALLBACK_CATEGORIES,
      });
    }

    const [productsRes, categoriesRes] = await Promise.all([
      adminDb
        .from('products')
        .select(
          `
          *,
          category:categories(*),
          variants:product_variants(*, inventory(*)),
          images:product_images(*)
        `
        )
        .order('created_at', { ascending: false }),
      adminDb.from('categories').select('*').order('sort_order', { ascending: true }),
    ]);

    if (productsRes.error) {
      return NextResponse.json(
        { error: productsRes.error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      source: 'supabase',
      products: productsRes.data ?? [],
      categories: categoriesRes.data ?? [],
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(adminProductSchema, body);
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

    const data = parsed.data;

    const { data: product, error: productError } = await adminDb
      .from('products')
      .insert({
        name: data.title,
        slug: data.slug,
        category_id: data.categoryId,
        short_description: data.shortDescription ?? null,
        description: data.description,
        base_price: data.basePriceInr,
        compare_at_price: data.compareAtPriceInr ?? null,
        is_customizable: data.isCustomizable,
        is_featured: data.isFeatured,
        is_active: data.isActive,
        gst_rate: data.gstRatePercent,
        hsn_code: data.hsnCode ?? '4414',
        tags: data.tags ?? [],
      })
      .select()
      .single();

    if (productError || !product) {
      return NextResponse.json(
        { error: productError?.message ?? 'Failed to create product' },
        { status: 400 }
      );
    }

    const { data: variant, error: variantError } = await adminDb
      .from('product_variants')
      .insert({
        product_id: product.id,
        sku: data.sku,
        title: 'Standard 12x16 • Matte Black',
        size: '12x16',
        frame_material: 'Teak Wood',
        frame_color: 'Matte Black',
        finish: 'Matte',
        price: data.basePriceInr,
        compare_at_price: data.compareAtPriceInr ?? null,
        is_default: true,
        is_active: true,
      })
      .select()
      .single();

    if (variantError || !variant) {
      return NextResponse.json(
        { error: variantError?.message ?? 'Product created but variant failed' },
        { status: 400 }
      );
    }

    await adminDb.from('inventory').insert({
      variant_id: variant.id,
      quantity_available: data.stockQuantity,
      quantity_reserved: 0,
      low_stock_threshold: 5,
    });

    await syncInventoryToFirestore({
      variantId: variant.id,
      quantityAvailable: data.stockQuantity ?? 0,
      lowStockThreshold: 5,
    }).catch(() => false);

    return NextResponse.json({ product, variant }, { status: 201 });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin', 'ops']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(adminProductPatchSchema, body);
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
    const productUpdate: Partial<ProductRow> = {};
    if (d.title !== undefined) productUpdate.name = d.title;
    if (d.slug !== undefined) productUpdate.slug = d.slug;
    if (d.categoryId !== undefined) productUpdate.category_id = d.categoryId;
    if (d.shortDescription !== undefined) productUpdate.short_description = d.shortDescription;
    if (d.description !== undefined) productUpdate.description = d.description;
    if (d.basePriceInr !== undefined) productUpdate.base_price = d.basePriceInr;
    if (d.compareAtPriceInr !== undefined) productUpdate.compare_at_price = d.compareAtPriceInr;
    if (d.isCustomizable !== undefined) productUpdate.is_customizable = d.isCustomizable;
    if (d.isFeatured !== undefined) productUpdate.is_featured = d.isFeatured;
    if (d.isBestseller !== undefined) productUpdate.is_bestseller = d.isBestseller;
    if (d.isActive !== undefined) productUpdate.is_active = d.isActive;
    if (d.gstRatePercent !== undefined) productUpdate.gst_rate = d.gstRatePercent;

    if (Object.keys(productUpdate).length > 0) {
      const { error } = await adminDb
        .from('products')
        .update(productUpdate)
        .eq('id', d.id);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }

    if (d.variantId) {
      const variantUpdate: Partial<ProductVariantRow> = {};
      if (d.sku !== undefined) variantUpdate.sku = d.sku;
      if (d.variantPriceInr !== undefined) variantUpdate.price = d.variantPriceInr;

      if (Object.keys(variantUpdate).length > 0) {
        await adminDb
          .from('product_variants')
          .update(variantUpdate)
          .eq('id', d.variantId);
      }

      if (d.stockQuantity !== undefined || d.lowStockThreshold !== undefined) {
        const invUpdate: Partial<InventoryRow> = {};
        if (d.stockQuantity !== undefined) invUpdate.quantity_available = d.stockQuantity;
        if (d.lowStockThreshold !== undefined) invUpdate.low_stock_threshold = d.lowStockThreshold;

        await adminDb
          .from('inventory')
          .update(invUpdate)
          .eq('variant_id', d.variantId);

        if (d.stockQuantity !== undefined) {
          await syncInventoryToFirestore({
            variantId: d.variantId,
            quantityAvailable: d.stockQuantity,
            lowStockThreshold: d.lowStockThreshold ?? 5,
          }).catch(() => false);
        }
      }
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
      return NextResponse.json({ error: 'Valid product id is required' }, { status: 400 });
    }

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json(
        { error: 'Supabase admin client is not configured' },
        { status: 503 }
      );
    }

    const { error } = await adminDb
      .from('products')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return handleAuthError(error);
  }
}
