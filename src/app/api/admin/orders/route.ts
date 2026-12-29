import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin, handleAuthError } from '@/lib/security/auth-guard';
import { parseBody } from '@/lib/security/validation';
import type { OrderRow, OrderStatus, PaymentStatus } from '@/types/database';
import { createAdminClient } from '@/lib/supabase/admin';
import { syncOrderToFirestore } from '@/lib/firebase/admin';

export const dynamic = 'force-dynamic';

const orderStatusUpdateSchema = z.object({
  orderId: z.string().uuid(),
  status: z.enum([
    'pending',
    'confirmed',
    'processing',
    'packed',
    'shipped',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'refunded',
  ]),
  paymentStatus: z
    .enum(['pending', 'authorized', 'paid', 'failed', 'refunded', 'partially_refunded'])
    .optional(),
  trackingNumber: z.string().trim().max(100).optional(),
  courierName: z.string().trim().max(100).optional(),
  note: z.string().trim().max(500).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();

    const adminDb = createAdminClient();
    if (!adminDb) {
      return NextResponse.json({ source: 'fallback', orders: [] });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let query = adminDb
      .from('orders')
      .select(
        `
        *,
        order_items(
          *,
          customization:product_customizations(*)
        ),
        payments(*),
        shipping_updates(*)
      `
      )
      .order('created_at', { ascending: false })
      .limit(100);

    if (status && status !== 'all') {
      query = query.eq('status', status as OrderStatus);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      source: 'supabase',
      orders: data ?? [],
    });
  } catch (error) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin(['super_admin', 'admin', 'ops', 'support']);

    const body = await request.json().catch(() => null);
    const parsed = parseBody(orderStatusUpdateSchema, body);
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

    const { orderId, status, paymentStatus, trackingNumber, courierName, note } =
      parsed.data;

    const updatePayload: Partial<OrderRow> = { status: status as OrderStatus };
    if (paymentStatus) {
      updatePayload.payment_status = paymentStatus as PaymentStatus;
    } else if (status === 'refunded') {
      updatePayload.payment_status = 'refunded';
    }
    if (note) {
      updatePayload.notes = note;
    }

    const { data: updatedOrder, error: updateError } = await adminDb
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId)
      .select('id, order_number, user_id, status, payment_status')
      .single();

    if (updateError || !updatedOrder) {
      return NextResponse.json(
        { error: updateError?.message ?? 'Order not found' },
        { status: 404 }
      );
    }

    await adminDb.from('shipping_updates').insert({
      order_id: orderId,
      status,
      courier_name: courierName ?? null,
      tracking_number: trackingNumber ?? null,
      description: note ?? `Order status updated to ${status.replace(/_/g, ' ')}`,
      event_time: new Date().toISOString(),
    });

    await syncOrderToFirestore({
      orderId: updatedOrder.id,
      orderNumber: updatedOrder.order_number,
      userId: updatedOrder.user_id,
      status: updatedOrder.status,
      paymentStatus: updatedOrder.payment_status,
      trackingNumber: trackingNumber ?? null,
      courierName: courierName ?? null,
    }).catch(() => false);

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    return handleAuthError(error);
  }
}
