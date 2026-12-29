'use client';

import { useEffect, useState } from 'react';
import {
  Eye,
  Download,
  Truck,
  XCircle,
  RotateCcw,
  Image as ImageIcon,
  Sparkles,
  X,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

interface CustomizationRecord {
  id?: string;
  uploaded_image_url?: string | null;
  uploaded_image_path?: string | null;
  preview_url?: string | null;
  crop_data?: Record<string, unknown> | null;
  custom_text?: string | null;
  font_family?: string | null;
  mat_color?: string | null;
  notes?: string | null;
}

interface OrderItemRecord {
  id: string;
  product_name: string;
  variant_title: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  customization_snapshot: Record<string, unknown> | null;
  customization?: CustomizationRecord | null;
}

interface OrderRecord {
  id: string;
  order_number: string;
  customer_email: string;
  customer_phone: string;
  status: string;
  payment_status: string;
  payment_method: string;
  subtotal: number;
  discount_amount: number;
  gst_amount: number;
  shipping_amount: number;
  total_amount: number;
  shipping_address: Record<string, string> | null;
  gift_message: string | null;
  notes: string | null;
  created_at: string;
  order_items?: OrderItemRecord[];
}

const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
] as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [newStatus, setNewStatus] = useState('confirmed');
  const [courierName, setCourierName] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  async function loadOrders(filter = statusFilter) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?status=${encodeURIComponent(filter)}`);
      const data = await res.json();
      setOrders(data.orders ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  function openOrder(order: OrderRecord) {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setCourierName('');
    setTrackingNumber('');
    setNote(order.notes ?? '');
    setFeedback(null);
  }

  async function handleStatusUpdate(targetStatus: string, paymentStatus?: string) {
    if (!selectedOrder) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: targetStatus,
          paymentStatus,
          courierName: courierName || undefined,
          trackingNumber: trackingNumber || undefined,
          note: note || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || 'Failed to update order');
        return;
      }
      setFeedback(`Order updated to ${targetStatus.replace(/_/g, ' ')}.`);
      await loadOrders(statusFilter);
      setSelectedOrder((prev) =>
        prev
          ? {
              ...prev,
              status: targetStatus,
              payment_status: paymentStatus ?? prev.payment_status,
            }
          : null
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#141413]">
            Orders &amp; Custom Print Production
          </h1>
          <p className="text-sm text-[#5C5A55]">
            Inspect original customer uploads, customizer previews, and manage fulfillment.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ').toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-[#E6E0D4] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E6E0D4] text-xs uppercase text-[#5C5A55]">
              <tr>
                <th className="px-4 py-3 font-medium">Order #</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D4]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    Loading orders...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    No orders found for this filter.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-4 py-3 font-semibold text-[#141413]">
                      {order.order_number}
                      <span className="block text-xs font-normal text-[#5C5A55]">
                        {new Date(order.created_at).toLocaleDateString('en-IN')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-[#141413]">{order.customer_email}</p>
                      <p className="text-xs text-[#5C5A55]">{order.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="uppercase text-xs font-medium text-[#141413]">
                        {order.payment_method}
                      </span>
                      <span className="block text-xs text-[#5C5A55] capitalize">
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-[#F2EFE9] px-2.5 py-0.5 text-xs font-medium capitalize text-[#141413]">
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#141413]">
                      {formatINR(order.total_amount)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openOrder(order)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2C2B29]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View &amp; Artwork
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail + Original Photo & Customizer Preview Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#E6E0D4]">
            <div className="sticky top-0 bg-white border-b border-[#E6E0D4] px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h2 className="text-lg font-bold text-[#141413]">
                  Order {selectedOrder.order_number}
                </h2>
                <p className="text-xs text-[#5C5A55]">
                  Placed {new Date(selectedOrder.created_at).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-2 rounded-lg hover:bg-[#F2EFE9]"
                aria-label="Close order details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {feedback && (
                <div className="rounded-lg bg-[#FEF3C7] border border-[#B45309]/30 px-4 py-2.5 text-sm text-[#141413]">
                  {feedback}
                </div>
              )}

              {/* Customer & Shipping */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl bg-[#FAF8F5] p-4 border border-[#E6E0D4]">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55] mb-2">
                    Customer &amp; Payment
                  </h3>
                  <p className="text-sm font-medium text-[#141413]">
                    {selectedOrder.customer_email}
                  </p>
                  <p className="text-sm text-[#5C5A55]">
                    {selectedOrder.customer_phone}
                  </p>
                  <p className="text-xs text-[#5C5A55] mt-2">
                    Method: <strong className="uppercase">{selectedOrder.payment_method}</strong> •{' '}
                    Payment: <strong className="capitalize">{selectedOrder.payment_status}</strong>
                  </p>
                </div>

                <div className="rounded-xl bg-[#FAF8F5] p-4 border border-[#E6E0D4]">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55] mb-2">
                    Shipping Address
                  </h3>
                  {selectedOrder.shipping_address ? (
                    <div className="text-sm text-[#141413] space-y-0.5">
                      <p className="font-medium">
                        {selectedOrder.shipping_address.fullName ||
                          selectedOrder.shipping_address.full_name}
                      </p>
                      <p className="text-[#5C5A55]">
                        {selectedOrder.shipping_address.addressLine1 ||
                          selectedOrder.shipping_address.address_line_1}
                      </p>
                      <p className="text-[#5C5A55]">
                        {selectedOrder.shipping_address.city},{' '}
                        {selectedOrder.shipping_address.state} -{' '}
                        {selectedOrder.shipping_address.pincode}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-[#5C5A55]">No address snapshot.</p>
                  )}
                </div>
              </div>

              {/* Order Items + ORIGINAL Photo + Final Preview Viewer */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#141413]">
                  Items, Original Customer Photo &amp; Frame Preview
                </h3>
                {(selectedOrder.order_items ?? []).map((item) => {
                  const snap = item.customization_snapshot ?? {};
                  const cust = item.customization;
                  const originalPhotoUrl =
                    cust?.uploaded_image_url ||
                    (typeof snap.uploadedImageUrl === 'string'
                      ? snap.uploadedImageUrl
                      : null);
                  const previewUrl =
                    cust?.preview_url ||
                    (typeof snap.previewUrl === 'string' ? snap.previewUrl : null);

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#E6E0D4] p-4 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#141413]">
                            {item.product_name}
                          </p>
                          <p className="text-xs text-[#5C5A55]">
                            {item.variant_title} • SKU: {item.sku} • Qty: {item.quantity}
                          </p>
                        </div>
                        <p className="font-semibold text-[#141413]">
                          {formatINR(item.total_price)}
                        </p>
                      </div>

                      {(originalPhotoUrl || previewUrl || Object.keys(snap).length > 0) && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#E6E0D4]">
                          {/* Original Uploaded Customer Photo */}
                          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#E6E0D4]">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold text-[#141413] flex items-center gap-1">
                                <ImageIcon className="h-3.5 w-3.5 text-[#B45309]" />
                                Original Customer Photo
                              </span>
                              {originalPhotoUrl && (
                                <a
                                  href={originalPhotoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="text-xs text-[#B45309] hover:underline inline-flex items-center gap-1"
                                >
                                  <Download className="h-3 w-3" />
                                  Original
                                </a>
                              )}
                            </div>
                            {originalPhotoUrl ? (
                              <img
                                src={originalPhotoUrl}
                                alt="Original customer upload"
                                className="w-full h-40 object-contain rounded bg-white border border-[#E6E0D4]"
                              />
                            ) : (
                              <div className="h-40 flex items-center justify-center text-xs text-[#5C5A55] bg-white rounded border border-dashed border-[#E6E0D4]">
                                No photo uploaded
                              </div>
                            )}
                          </div>

                          {/* Final Customizer Preview */}
                          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#E6E0D4]">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-semibold text-[#141413] flex items-center gap-1">
                                <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                                Final Frame Preview
                              </span>
                              {previewUrl && (
                                <a
                                  href={previewUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-xs text-[#B45309] hover:underline"
                                >
                                  Open
                                </a>
                              )}
                            </div>
                            {previewUrl ? (
                              <img
                                src={previewUrl}
                                alt="Final custom frame preview"
                                className="w-full h-40 object-contain rounded bg-white border border-[#E6E0D4]"
                              />
                            ) : (
                              <div className="h-40 flex items-center justify-center text-xs text-[#5C5A55] bg-white rounded border border-dashed border-[#E6E0D4]">
                                Standard product (no preview)
                              </div>
                            )}
                          </div>

                          {/* Customization Specifications */}
                          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#E6E0D4] text-xs space-y-1.5">
                            <p className="font-semibold text-[#141413] mb-1">
                              Customization Specs
                            </p>
                            <p>
                              <span className="text-[#5C5A55]">Frame Color:</span>{' '}
                              {String(snap.frameColor ?? '—')}
                            </p>
                            <p>
                              <span className="text-[#5C5A55]">Size:</span>{' '}
                              {String(snap.frameSize ?? '—')}
                            </p>
                            <p>
                              <span className="text-[#5C5A55]">Finish:</span>{' '}
                              {String(snap.finish ?? '—')}
                            </p>
                            <p>
                              <span className="text-[#5C5A55]">Mat Board:</span>{' '}
                              {String(cust?.mat_color ?? snap.matBoard ?? '—')}
                            </p>
                            {Boolean(cust?.custom_text || snap.customText) && (
                              <p>
                                <span className="text-[#5C5A55]">Engraving/Text:</span>{' '}
                                &ldquo;{String(cust?.custom_text ?? snap.customText)}&rdquo;
                              </p>
                            )}
                            {Boolean(cust?.crop_data || snap.crop) && (
                              <p className="text-[11px] text-[#5C5A55] break-all">
                                Crop: {JSON.stringify(cust?.crop_data ?? snap.crop)}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Status Update & Cancellation / Refund */}
              <div className="rounded-xl border border-[#E6E0D4] bg-[#FAF8F5] p-5 space-y-4">
                <h3 className="text-sm font-bold text-[#141413] flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#B45309]" />
                  Update Fulfillment Status
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ').toUpperCase()}
                      </option>
                    ))}
                  </select>
                  <input
                    value={courierName}
                    onChange={(e) => setCourierName(e.target.value)}
                    placeholder="Courier (e.g. BlueDart, Delhivery)"
                    className="rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
                  />
                  <input
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="AWB / Tracking Number"
                    className="rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Fulfillment or refund note..."
                  className="w-full rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusUpdate('cancelled')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Cancel Order
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleStatusUpdate('refunded', 'refunded')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-medium text-amber-800 hover:bg-amber-50 disabled:opacity-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Mark Refunded
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleStatusUpdate(newStatus)}
                    className="rounded-lg bg-[#141413] px-5 py-2 text-sm font-medium text-white hover:bg-[#2C2B29] disabled:opacity-50"
                  >
                    {saving ? 'Updating...' : 'Save Status Update'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
