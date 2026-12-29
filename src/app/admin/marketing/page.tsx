'use client';

import { useEffect, useState } from 'react';
import { Tag, Image as ImageIcon, Star, Globe, Plus, Trash2, Save } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import type { BannerRow, CouponRow } from '@/types/database';

interface FeaturedProductItem {
  id: string;
  name: string;
  slug: string;
  is_featured: boolean;
  is_bestseller: boolean;
  base_price: number;
}

export default function AdminMarketingPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [products, setProducts] = useState<FeaturedProductItem[]>([]);
  const [seo, setSeo] = useState({
    defaultTitle: 'KalaFrame — Custom Photo Frames, Car Enthusiast Art & Home Decor',
    defaultDescription:
      'Handcrafted custom photo frames, Porsche & supercar collector wall art, solid Indian teak frames, and personalized gifts.',
    ogImageUrl: '/images/og-default.jpg',
  });
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: 15,
    minOrderAmountInr: 999,
  });
  const [newBanner, setNewBanner] = useState({
    title: '',
    subtitle: '',
    badgeText: 'LIMITED DROP',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    placement: 'promo_strip' as 'hero' | 'promo_strip' | 'category_banner' | 'announcement',
  });
  const [message, setMessage] = useState<string | null>(null);

  async function loadAll() {
    const [couponsRes, mktRes, settingsRes] = await Promise.all([
      fetch('/api/admin/coupons').then((r) => r.json()),
      fetch('/api/admin/marketing').then((r) => r.json()),
      fetch('/api/admin/settings').then((r) => r.json()),
    ]);
    setCoupons(couponsRes.coupons ?? []);
    setBanners(mktRes.banners ?? []);
    setProducts(mktRes.featuredProducts ?? []);
    if (settingsRes.settings?.seo) {
      setSeo(settingsRes.settings.seo);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function createCoupon(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newCoupon,
        discountValue: Number(newCoupon.discountValue),
        minOrderAmountInr: Number(newCoupon.minOrderAmountInr),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || 'Failed to create coupon');
      return;
    }
    setNewCoupon({
      code: '',
      description: '',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmountInr: 999,
    });
    setMessage('Coupon created.');
    await loadAll();
  }

  async function toggleCoupon(coupon: CouponRow) {
    await fetch('/api/admin/coupons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.is_active }),
    });
    await loadAll();
  }

  async function deleteCoupon(id: string) {
    await fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' });
    await loadAll();
  }

  async function createBanner(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/admin/marketing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBanner),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || 'Failed to create banner');
      return;
    }
    setNewBanner({
      title: '',
      subtitle: '',
      badgeText: 'LIMITED DROP',
      ctaLabel: 'Shop Now',
      ctaHref: '/shop',
      placement: 'promo_strip',
    });
    setMessage('Banner published.');
    await loadAll();
  }

  async function toggleFeatured(product: FeaturedProductItem) {
    await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: product.id, isFeatured: !product.is_featured }),
    });
    await loadAll();
  }

  async function saveSeo(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seo }),
    });
    if (res.ok) setMessage('SEO metadata saved.');
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#141413]">
          Marketing, Coupons &amp; SEO
        </h1>
        <p className="text-sm text-[#5C5A55]">
          Manage discount codes, promotional banners, featured homepage picks, and global SEO tags.
        </p>
      </div>

      {message && (
        <div className="rounded-lg border border-[#E6E0D4] bg-white px-4 py-3 text-sm text-[#141413]">
          {message}
        </div>
      )}

      {/* Coupons */}
      <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
          <Tag className="h-4 w-4 text-[#B45309]" />
          Coupons &amp; Promo Codes
        </h2>

        <form onSubmit={createCoupon} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            required
            value={newCoupon.code}
            onChange={(e) =>
              setNewCoupon((p) => ({ ...p, code: e.target.value.toUpperCase() }))
            }
            placeholder="CODE (e.g. DIWALI20)"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm uppercase"
          />
          <select
            value={newCoupon.discountType}
            onChange={(e) =>
              setNewCoupon((p) => ({
                ...p,
                discountType: e.target.value as 'percentage' | 'fixed',
              }))
            }
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm bg-white"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed (INR)</option>
          </select>
          <input
            type="number"
            required
            min={1}
            value={newCoupon.discountValue}
            onChange={(e) =>
              setNewCoupon((p) => ({ ...p, discountValue: Number(e.target.value) }))
            }
            placeholder="Discount Value"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={newCoupon.minOrderAmountInr}
            onChange={(e) =>
              setNewCoupon((p) => ({
                ...p,
                minOrderAmountInr: Number(e.target.value),
              }))
            }
            placeholder="Min Order (INR)"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#2C2B29]"
          >
            <Plus className="h-4 w-4" />
            Add Coupon
          </button>
        </form>

        <div className="divide-y divide-[#E6E0D4]">
          {coupons.map((c) => (
            <div
              key={c.id}
              className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
            >
              <div>
                <span className="font-mono font-bold text-[#141413] mr-2">
                  {c.code}
                </span>
                <span className="text-[#5C5A55]">
                  {c.discount_type === 'percentage'
                    ? `${c.discount_value}% off`
                    : `${formatINR(c.discount_value)} off`}{' '}
                  • Min order {formatINR(c.min_order_amount)} • Used {c.used_count} times
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCoupon(c)}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    c.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {c.is_active ? 'Active' : 'Paused'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCoupon(c.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  aria-label={`Delete ${c.code}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banners & Featured Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[#B45309]" />
            Promo Banners
          </h2>
          <form onSubmit={createBanner} className="space-y-3">
            <input
              required
              value={newBanner.title}
              onChange={(e) => setNewBanner((p) => ({ ...p, title: e.target.value }))}
              placeholder="Banner headline"
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newBanner.placement}
                onChange={(e) =>
                  setNewBanner((p) => ({
                    ...p,
                    placement: e.target.value as typeof newBanner.placement,
                  }))
                }
                className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm bg-white"
              >
                <option value="promo_strip">Promo Strip</option>
                <option value="hero">Hero Banner</option>
                <option value="category_banner">Category Banner</option>
                <option value="announcement">Announcement Bar</option>
              </select>
              <input
                value={newBanner.ctaHref}
                onChange={(e) =>
                  setNewBanner((p) => ({ ...p, ctaHref: e.target.value }))
                }
                placeholder="/shop"
                className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white"
            >
              Add Banner
            </button>
          </form>

          <div className="divide-y divide-[#E6E0D4] pt-2">
            {banners.map((b) => (
              <div key={b.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-[#141413]">{b.title}</p>
                  <p className="text-xs text-[#5C5A55] uppercase">{b.placement}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs ${
                    b.is_active
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-200 text-stone-700'
                  }`}
                >
                  {b.is_active ? 'Live' : 'Hidden'}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
            <Star className="h-4 w-4 text-[#B45309]" />
            Featured Products
          </h2>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#E6E0D4]">
            {products.map((p) => (
              <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
                <div className="min-w-0 pr-3">
                  <p className="font-medium text-[#141413] truncate">{p.name}</p>
                  <p className="text-xs text-[#5C5A55]">{formatINR(p.base_price)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFeatured(p)}
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    p.is_featured
                      ? 'bg-[#FEF3C7] text-[#B45309]'
                      : 'bg-[#F2EFE9] text-[#5C5A55]'
                  }`}
                >
                  {p.is_featured ? 'Featured' : 'Set Featured'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Global SEO Metadata */}
      <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#141413] flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#B45309]" />
          Global SEO Metadata
        </h2>
        <form onSubmit={saveSeo} className="space-y-4 max-w-2xl">
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Default Meta Title
            </label>
            <input
              value={seo.defaultTitle}
              onChange={(e) => setSeo((s) => ({ ...s, defaultTitle: e.target.value }))}
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Default Meta Description
            </label>
            <textarea
              rows={2}
              value={seo.defaultDescription}
              onChange={(e) =>
                setSeo((s) => ({ ...s, defaultDescription: e.target.value }))
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#2C2B29]"
          >
            <Save className="h-4 w-4" />
            Save SEO Defaults
          </button>
        </form>
      </section>
    </div>
  );
}
