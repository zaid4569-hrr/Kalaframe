'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Users,
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';

interface OverviewData {
  source: string;
  kpis: {
    totalRevenueInr: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    cancelledOrders: number;
    totalCustomers: number;
  };
  lowStockAlerts: {
    variantId: string;
    productName: string;
    variantTitle: string;
    sku: string;
    quantityAvailable: number;
    lowStockThreshold: number;
  }[];
  bestSellers: {
    productId: string;
    name: string;
    slug?: string;
    unitsSold: number;
    revenueInr: number;
  }[];
  salesSeries: {
    date: string;
    revenue: number;
    orders: number;
  }[];
  recentOrders: {
    id: string;
    order_number: string;
    customer_email: string;
    status: string;
    payment_method: string;
    total_amount: number;
    created_at: string;
  }[];
}

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/overview')
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || 'Failed to load overview');
        }
        return res.json();
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-[#E6E0D4] rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-[#E6E0D4]" />
          ))}
        </div>
        <div className="h-72 bg-white rounded-xl border border-[#E6E0D4]" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        {error || 'Unable to load admin overview.'}
      </div>
    );
  }

  const maxRevenue = Math.max(
    1,
    ...data.salesSeries.map((point) => point.revenue)
  );

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatINR(data.kpis.totalRevenueInr),
      icon: IndianRupee,
      accent: 'text-[#B45309] bg-[#FEF3C7]',
    },
    {
      label: 'Total Orders',
      value: String(data.kpis.totalOrders),
      icon: ShoppingBag,
      accent: 'text-[#141413] bg-[#F2EFE9]',
    },
    {
      label: 'Pending / Active',
      value: String(data.kpis.pendingOrders),
      icon: Clock,
      accent: 'text-amber-700 bg-amber-100',
    },
    {
      label: 'Completed',
      value: String(data.kpis.completedOrders),
      icon: CheckCircle2,
      accent: 'text-[#2D5A3C] bg-emerald-100',
    },
    {
      label: 'Customers',
      value: String(data.kpis.totalCustomers),
      icon: Users,
      accent: 'text-sky-700 bg-sky-100',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#141413]">
            Studio Overview
          </h1>
          <p className="text-sm text-[#5C5A55]">
            Live revenue, order fulfillment, best-sellers, and inventory health.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#2C2B29] transition-colors"
          >
            Manage Orders
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#E6E0D4] bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium uppercase tracking-wider text-[#5C5A55]">
                  {card.label}
                </span>
                <span className={`p-2 rounded-lg ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="text-2xl font-bold text-[#141413]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Sales Analytics + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-[#E6E0D4] bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-bold text-[#141413] flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#B45309]" />
                7-Day Sales Analytics
              </h2>
              <p className="text-xs text-[#5C5A55]">
                Daily net revenue (excluding cancelled &amp; refunded orders)
              </p>
            </div>
          </div>

          <div className="h-52 flex items-end gap-3 pt-4">
            {data.salesSeries.map((day) => {
              const heightPct = Math.max(
                6,
                Math.round((day.revenue / maxRevenue) * 100)
              );
              return (
                <div
                  key={day.date}
                  className="flex-1 flex flex-col items-center gap-2 group"
                >
                  <div className="text-[11px] font-medium text-[#5C5A55] opacity-0 group-hover:opacity-100 transition-opacity">
                    {formatINR(day.revenue)}
                  </div>
                  <div className="w-full bg-[#F2EFE9] rounded-t-lg h-36 flex items-end overflow-hidden">
                    <div
                      className="w-full bg-[#B45309] rounded-t-lg transition-all duration-300 group-hover:bg-[#92400E]"
                      style={{ height: `${heightPct}%` }}
                      title={`${day.date}: ${formatINR(day.revenue)} (${day.orders} orders)`}
                    />
                  </div>
                  <span className="text-[11px] text-[#5C5A55]">
                    {day.date.slice(5)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#141413] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Low-Stock Alerts
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[#B45309] hover:underline"
            >
              Restock
            </Link>
          </div>

          {data.lowStockAlerts.length === 0 ? (
            <p className="text-sm text-[#5C5A55] py-8 text-center">
              All frame variants are well-stocked.
            </p>
          ) : (
            <ul className="divide-y divide-[#E6E0D4]">
              {data.lowStockAlerts.slice(0, 6).map((alert) => (
                <li key={alert.variantId} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#141413] truncate">
                      {alert.productName}
                    </p>
                    <p className="text-xs text-[#5C5A55] truncate">
                      {alert.sku} • {alert.variantTitle}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                    {alert.quantityAvailable} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Best Sellers & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6">
          <h2 className="text-base font-bold text-[#141413] mb-4">
            Best-Selling Products
          </h2>
          {data.bestSellers.length === 0 ? (
            <p className="text-sm text-[#5C5A55] py-6 text-center">
              No completed product sales recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {data.bestSellers.map((item, idx) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between rounded-lg bg-[#FAF8F5] px-4 py-3 border border-[#E6E0D4]/60"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#141413] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#141413] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#5C5A55]">
                        {item.unitsSold} units sold
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#141413]">
                    {formatINR(item.revenueInr)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[#E6E0D4] bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#141413]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-[#B45309] hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-[#5C5A55] py-6 text-center">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E6E0D4] text-xs text-[#5C5A55]">
                    <th className="pb-2 font-medium">Order</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0D4]">
                  {data.recentOrders.slice(0, 6).map((order) => (
                    <tr key={order.id}>
                      <td className="py-2.5 font-medium text-[#141413]">
                        {order.order_number}
                      </td>
                      <td className="py-2.5 text-[#5C5A55] truncate max-w-[140px]">
                        {order.customer_email}
                      </td>
                      <td className="py-2.5">
                        <span className="inline-block rounded-full bg-[#F2EFE9] px-2 py-0.5 text-xs font-medium capitalize text-[#141413]">
                          {order.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-semibold text-[#141413]">
                        {formatINR(order.total_amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
