import { NextResponse } from 'next/server';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { createAdminClient } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({ source: 'fallback', customers: [] });
    }

    const [profilesRes, ordersRes] = await Promise.all([
      adminDb
        .from('profiles')
        .select('id, full_name, email, phone, marketing_opt_in, created_at')
        .order('created_at', { ascending: false })
        .limit(200),
      adminDb
        .from('orders')
        .select('user_id, customer_email, total_amount, status, created_at')
        .limit(1000),
    ]);

    if (profilesRes.error) {
      return NextResponse.json({ error: profilesRes.error.message }, { status: 500 });
    }

    const orderStats = new Map<
      string,
      { orderCount: number; totalSpent: number; lastOrderAt: string | null }
    >();

    for (const order of ordersRes.data ?? []) {
      const key = order.user_id ?? order.customer_email;
      const stat = orderStats.get(key) ?? {
        orderCount: 0,
        totalSpent: 0,
        lastOrderAt: null,
      };
      stat.orderCount += 1;
      if (order.status !== 'cancelled' && order.status !== 'refunded') {
        stat.totalSpent += Number(order.total_amount ?? 0);
      }
      if (!stat.lastOrderAt || order.created_at > stat.lastOrderAt) {
        stat.lastOrderAt = order.created_at;
      }
      orderStats.set(key, stat);
    }

    const customers = (profilesRes.data ?? []).map((p) => {
      const stat =
        orderStats.get(p.id) ??
        (p.email ? orderStats.get(p.email) : undefined) ?? {
          orderCount: 0,
          totalSpent: 0,
          lastOrderAt: null,
        };
      return {
        ...p,
        orderCount: stat.orderCount,
        totalSpentInr: stat.totalSpent,
        lastOrderAt: stat.lastOrderAt,
      };
    });

    return NextResponse.json({ source: 'supabase', customers });
  } catch (error) {
    return handleAuthError(error);
  }
}
