import { NextResponse } from 'next/server';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { createAdminClient } from '@/lib/supabase/admin';
import { FALLBACK_PRODUCTS } from '@/data/catalog-fallback';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({
        source: 'fallback',
        kpis: {
          totalRevenueInr: 0,
          totalOrders: 0,
          pendingOrders: 0,
          completedOrders: 0,
          cancelledOrders: 0,
          totalCustomers: 0,
        },
        lowStockAlerts: FALLBACK_PRODUCTS.flatMap((p) =>
          p.variants
            .filter(
              (v) =>
                v.inventory &&
                v.inventory.quantity_available <= v.inventory.low_stock_threshold
            )
            .map((v) => ({
              variantId: v.id,
              productName: p.name,
              variantTitle: v.title,
              sku: v.sku,
              quantityAvailable: v.inventory?.quantity_available ?? 0,
              lowStockThreshold: v.inventory?.low_stock_threshold ?? 5,
            }))
        ),
        bestSellers: FALLBACK_PRODUCTS.filter((p) => p.is_bestseller)
          .slice(0, 5)
          .map((p) => ({
            productId: p.id,
            name: p.name,
            slug: p.slug,
            unitsSold: p.review_count * 3,
            revenueInr: p.base_price * p.review_count * 3,
          })),
        salesSeries: buildEmptySalesSeries(7),
        recentOrders: [],
      });
    }

    const [ordersRes, profilesRes, lowStockRes, orderItemsRes] = await Promise.all([
      adminDb
        .from('orders')
        .select(
          'id, order_number, customer_email, status, payment_status, payment_method, total_amount, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(500),
      adminDb.from('profiles').select('id', { count: 'exact', head: true }),
      adminDb
        .from('inventory')
        .select(
          'variant_id, quantity_available, low_stock_threshold, product_variants(id, sku, title, products(id, name, slug))'
        )
        .lte('quantity_available', 10)
        .order('quantity_available', { ascending: true })
        .limit(20),
      adminDb
        .from('order_items')
        .select('product_id, product_name, quantity, total_price')
        .limit(1000),
    ]);

    const orders = ordersRes.data ?? [];
    const totalCustomers = profilesRes.count ?? 0;

    let totalRevenueInr = 0;
    let pendingOrders = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;

    for (const order of orders) {
      if (order.status !== 'cancelled' && order.status !== 'refunded') {
        totalRevenueInr += Number(order.total_amount ?? 0);
      }
      if (
        order.status === 'pending' ||
        order.status === 'confirmed' ||
        order.status === 'processing' ||
        order.status === 'packed'
      ) {
        pendingOrders += 1;
      } else if (order.status === 'delivered') {
        completedOrders += 1;
      } else if (order.status === 'cancelled' || order.status === 'refunded') {
        cancelledOrders += 1;
      }
    }

    // Build 7-day sales series
    const seriesMap = new Map<string, { date: string; revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      seriesMap.set(key, { date: key, revenue: 0, orders: 0 });
    }
    for (const order of orders) {
      if (order.status === 'cancelled' || order.status === 'refunded') continue;
      const dayKey = String(order.created_at).slice(0, 10);
      const entry = seriesMap.get(dayKey);
      if (entry) {
        entry.revenue += Number(order.total_amount ?? 0);
        entry.orders += 1;
      }
    }

    // Aggregate best-sellers
    const productSales = new Map<
      string,
      { productId: string; name: string; unitsSold: number; revenueInr: number }
    >();
    for (const item of orderItemsRes.data ?? []) {
      const key = item.product_id ?? item.product_name;
      const existing = productSales.get(key) ?? {
        productId: key,
        name: item.product_name,
        unitsSold: 0,
        revenueInr: 0,
      };
      existing.unitsSold += Number(item.quantity ?? 0);
      existing.revenueInr += Number(item.total_price ?? 0);
      productSales.set(key, existing);
    }

    const bestSellers = Array.from(productSales.values())
      .sort((a, b) => b.revenueInr - a.revenueInr)
      .slice(0, 5);

    const lowStockAlerts = (lowStockRes.data ?? [])
      .filter((row) => row.quantity_available <= row.low_stock_threshold)
      .map((row) => {
        const variant = row.product_variants as unknown as {
          id: string;
          sku: string;
          title: string;
          products: { id: string; name: string; slug: string } | null;
        } | null;
        return {
          variantId: row.variant_id,
          productName: variant?.products?.name ?? 'Unknown Product',
          variantTitle: variant?.title ?? 'Default',
          sku: variant?.sku ?? '',
          quantityAvailable: row.quantity_available,
          lowStockThreshold: row.low_stock_threshold,
        };
      });

    return NextResponse.json({
      source: 'supabase',
      kpis: {
        totalRevenueInr,
        totalOrders: orders.length,
        pendingOrders,
        completedOrders,
        cancelledOrders,
        totalCustomers,
      },
      lowStockAlerts,
      bestSellers,
      salesSeries: Array.from(seriesMap.values()),
      recentOrders: orders.slice(0, 10),
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

function buildEmptySalesSeries(days: number) {
  const result: { date: string; revenue: number; orders: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push({
      date: d.toISOString().slice(0, 10),
      revenue: 0,
      orders: 0,
    });
  }
  return result;
}
