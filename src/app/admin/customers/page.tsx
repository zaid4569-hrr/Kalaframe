'use client';

import { useEffect, useState } from 'react';
import { Search, Mail, Phone } from 'lucide-react';
import { formatINR } from '@/lib/utils';

interface CustomerRecord {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  marketing_opt_in: boolean;
  created_at: string;
  orderCount: number;
  totalSpentInr: number;
  lastOrderAt: string | null;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/admin/customers')
      .then((res) => res.json())
      .then((data) => setCustomers(data.customers ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.full_name ?? '').toLowerCase().includes(q) ||
      (c.email ?? '').toLowerCase().includes(q) ||
      (c.phone ?? '').includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#141413]">Customers</h1>
        <p className="text-sm text-[#5C5A55]">
          Registered collectors, order history, and lifetime value.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-[#5C5A55] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, or phone..."
          className="w-full rounded-lg border border-[#E6E0D4] bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-xl border border-[#E6E0D4] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E6E0D4] text-xs uppercase text-[#5C5A55]">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Orders</th>
                <th className="px-4 py-3 font-medium">Lifetime Spend</th>
                <th className="px-4 py-3 font-medium">Marketing</th>
                <th className="px-4 py-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D4]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    Loading customers...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    No customer profiles found.
                  </td>
                </tr>
              ) : (
                filtered.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="px-4 py-3 font-semibold text-[#141413]">
                      {customer.full_name || 'KalaFrame Collector'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5C5A55] space-y-1">
                      {customer.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />
                          {customer.email}
                        </div>
                      )}
                      {customer.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          {customer.phone}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#141413]">
                      {customer.orderCount}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#141413]">
                      {formatINR(customer.totalSpentInr)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          customer.marketing_opt_in
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {customer.marketing_opt_in ? 'Opted In' : 'Transactional'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5C5A55]">
                      {new Date(customer.created_at).toLocaleDateString('en-IN')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
