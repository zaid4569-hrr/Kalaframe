'use client';

import { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Save, Check, X } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import type { CategoryRow, ProductWithDetails } from '@/types/database';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showCreate, setShowCreate] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({
    title: '',
    slug: '',
    categoryId: '',
    shortDescription: '',
    description: '',
    basePriceInr: 1499,
    compareAtPriceInr: 1999,
    sku: '',
    stockQuantity: 25,
    isCustomizable: true,
    isFeatured: false,
    gstRatePercent: 12,
  });

  async function loadProducts() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      setProducts(data.products ?? []);
      setCategories(data.categories ?? []);
      if (!newProduct.categoryId && data.categories?.[0]?.id) {
        setNewProduct((prev) => ({ ...prev, categoryId: data.categories[0].id }));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newProduct,
        basePriceInr: Number(newProduct.basePriceInr),
        compareAtPriceInr: newProduct.compareAtPriceInr
          ? Number(newProduct.compareAtPriceInr)
          : null,
        stockQuantity: Number(newProduct.stockQuantity),
        gstRatePercent: Number(newProduct.gstRatePercent),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || 'Failed to create product');
      return;
    }
    setShowCreate(false);
    setNewProduct({
      title: '',
      slug: '',
      categoryId: categories[0]?.id ?? '',
      shortDescription: '',
      description: '',
      basePriceInr: 1499,
      compareAtPriceInr: 1999,
      sku: '',
      stockQuantity: 25,
      isCustomizable: true,
      isFeatured: false,
      gstRatePercent: 12,
    });
    setMessage('Product created successfully.');
    await loadProducts();
  }

  async function handleQuickUpdate(
    productId: string,
    variantId: string | undefined,
    updates: { basePriceInr?: number; stockQuantity?: number; isFeatured?: boolean; isActive?: boolean }
  ) {
    setMessage(null);
    const res = await fetch('/api/admin/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: productId,
        variantId,
        ...updates,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMessage(json.error || 'Failed to update product');
      return;
    }
    setMessage('Product updated.');
    await loadProducts();
  }

  async function handleDeactivate(productId: string) {
    const res = await fetch(`/api/admin/products?id=${productId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setMessage('Product archived.');
      await loadProducts();
    }
  }

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      categoryFilter === 'all' || p.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#141413]">
            Products &amp; Inventory
          </h1>
          <p className="text-sm text-[#5C5A55]">
            Manage frame catalog, variants, pricing, GST rates, and stock levels.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#92400E] transition-colors"
        >
          {showCreate ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showCreate ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-[#E6E0D4] bg-white px-4 py-3 text-sm text-[#141413]">
          {message}
        </div>
      )}

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-[#141413]">New Product</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Product Title
              </label>
              <input
                required
                value={newProduct.title}
                onChange={(e) => {
                  const title = e.target.value;
                  const slug = title
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, '');
                  setNewProduct((prev) => ({ ...prev, title, slug }));
                }}
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
                placeholder="Porsche 911 GT3 RS Teak Frame"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                URL Slug
              </label>
              <input
                required
                value={newProduct.slug}
                onChange={(e) =>
                  setNewProduct((prev) => ({ ...prev, slug: e.target.value }))
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Category
              </label>
              <select
                value={newProduct.categoryId}
                onChange={(e) =>
                  setNewProduct((prev) => ({ ...prev, categoryId: e.target.value }))
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                SKU
              </label>
              <input
                required
                value={newProduct.sku}
                onChange={(e) =>
                  setNewProduct((prev) => ({ ...prev, sku: e.target.value }))
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
                placeholder="KF-CAR-911-12X16"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Base Price (INR)
              </label>
              <input
                type="number"
                required
                min={1}
                value={newProduct.basePriceInr}
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    basePriceInr: Number(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Initial Stock
              </label>
              <input
                type="number"
                required
                min={0}
                value={newProduct.stockQuantity}
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    stockQuantity: Number(e.target.value),
                  }))
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Description
            </label>
            <textarea
              required
              rows={3}
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct((prev) => ({ ...prev, description: e.target.value }))
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              placeholder="Handcrafted Nilambur teak frame with 300GSM archival matte print..."
            />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newProduct.isCustomizable}
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    isCustomizable: e.target.checked,
                  }))
                }
              />
              Customizable Photo Frame
            </label>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={newProduct.isFeatured}
                onChange={(e) =>
                  setNewProduct((prev) => ({
                    ...prev,
                    isFeatured: e.target.checked,
                  }))
                }
              />
              Featured on Homepage
            </label>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2C2B29]"
          >
            <Save className="h-4 w-4" />
            Save Product
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#5C5A55] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or slug..."
            className="w-full rounded-lg border border-[#E6E0D4] bg-white pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-[#E6E0D4] bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-[#E6E0D4] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] border-b border-[#E6E0D4] text-xs uppercase text-[#5C5A55]">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Variants &amp; Stock</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D4]">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    Loading catalog...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#5C5A55]">
                    No products match your filter.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => {
                  const defaultVariant = product.variants?.[0];
                  const totalStock = (product.variants ?? []).reduce(
                    (sum, v) => sum + (v.inventory?.quantity_available ?? 0),
                    0
                  );

                  return (
                    <tr key={product.id} className="hover:bg-[#FAF8F5]/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#141413]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#5C5A55]">/{product.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-[#5C5A55]">
                        {product.category?.name ?? 'Uncategorized'}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#141413]">
                        {formatINR(product.base_price)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[#5C5A55]">
                            {product.variants?.length ?? 0} var •
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                              totalStock <= 5
                                ? 'bg-red-100 text-red-700'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {totalStock} in stock
                          </span>
                          {defaultVariant && (
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickUpdate(product.id, defaultVariant.id, {
                                  stockQuantity:
                                    (defaultVariant.inventory?.quantity_available ?? 0) +
                                    10,
                                })
                              }
                              className="text-xs text-[#B45309] hover:underline"
                            >
                              +10
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleQuickUpdate(product.id, undefined, {
                                isFeatured: !product.is_featured,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              product.is_featured
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : 'bg-[#F2EFE9] text-[#5C5A55]'
                            }`}
                          >
                            {product.is_featured && <Check className="h-3 w-3" />}
                            Featured
                          </button>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs ${
                              product.is_active
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {product.is_active ? 'Active' : 'Archived'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeactivate(product.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E6E0D4] px-2.5 py-1 text-xs text-red-700 hover:bg-red-50"
                          title="Archive product"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Archive
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
