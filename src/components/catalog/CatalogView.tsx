'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Filter,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/ui/StarRating';
import type { ProductSortOption } from '@/lib/catalog';
import { cn, formatINR } from '@/lib/utils';
import type { CategoryRow, ProductWithDetails } from '@/types/database';

interface CatalogViewProps {
  products: ProductWithDetails[];
  categories: CategoryRow[];
  initialCategory?: string;
  initialSearch?: string;
  initialSort?: ProductSortOption;
  hideCategoryFilter?: boolean;
}

function getStockCount(product: ProductWithDetails): number {
  if (!product.variants || product.variants.length === 0) return 0;
  return product.variants.reduce((sum, v) => {
    if (!v.inventory) return sum + 10;
    return (
      sum +
      Math.max(
        0,
        (v.inventory.quantity_available ?? 0) -
          (v.inventory.quantity_reserved ?? 0)
      )
    );
  }, 0);
}

export function CatalogView({
  products,
  categories,
  initialCategory = 'all',
  initialSearch = '',
  initialSort = 'featured',
  hideCategoryFilter = false,
}: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<ProductSortOption>(initialSort);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [customizableOnly, setCustomizableOnly] = useState<boolean>(false);
  const [minRating, setMinRating] = useState<number>(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (!hideCategoryFilter && selectedCategory !== 'all') {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter((p) => {
        const hay = [
          p.name,
          p.short_description ?? '',
          p.category?.name ?? '',
          ...(p.tags ?? []),
          ...p.variants.map((v) => `${v.title} ${v.frame_material ?? ''} ${v.sku}`),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    if (inStockOnly) {
      list = list.filter((p) => getStockCount(p) > 0);
    }

    if (customizableOnly) {
      list = list.filter((p) => p.is_customizable);
    }

    if (minRating > 0) {
      list = list.filter((p) => p.avg_rating >= minRating);
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.base_price - b.base_price;
        case 'price-desc':
          return b.base_price - a.base_price;
        case 'newest':
          if (a.is_new_arrival !== b.is_new_arrival) {
            return a.is_new_arrival ? -1 : 1;
          }
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case 'bestsellers':
          if (a.is_bestseller !== b.is_bestseller) {
            return a.is_bestseller ? -1 : 1;
          }
          return b.review_count - a.review_count;
        case 'rating':
          return b.avg_rating - a.avg_rating || b.review_count - a.review_count;
        case 'featured':
        default:
          if (a.is_featured !== b.is_featured) {
            return a.is_featured ? -1 : 1;
          }
          return b.review_count - a.review_count;
      }
    });

    return list;
  }, [
    products,
    hideCategoryFilter,
    selectedCategory,
    searchQuery,
    inStockOnly,
    customizableOnly,
    minRating,
    sortBy,
  ]);

  const resetFilters = () => {
    if (!hideCategoryFilter) setSelectedCategory('all');
    setSearchQuery('');
    setInStockOnly(false);
    setCustomizableOnly(false);
    setMinRating(0);
    setSortBy('featured');
  };

  return (
    <div className="space-y-6">
      {/* Top Search & Sort Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#141413]/10 bg-white p-3.5 sm:p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C5A55]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search frames, Porsche 911, teakwood, SKU..."
            aria-label="Search products"
            className="w-full rounded-full border border-[#141413]/15 bg-[#FAF8F5] pl-10 pr-4 py-2 text-sm text-[#141413] placeholder:text-[#5C5A55] focus:border-[#B45309] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex lg:hidden items-center gap-1.5 rounded-full border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#141413] cursor-pointer"
          >
            <Filter className="h-3.5 w-3.5" />
            Filters
          </button>

          <span className="text-xs text-[#5C5A55]">
            Showing <strong className="text-[#141413]">{filteredProducts.length}</strong>{' '}
            {filteredProducts.length === 1 ? 'frame' : 'frames'}
          </span>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#5C5A55]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
              aria-label="Sort products"
              className="rounded-full border border-[#141413]/15 bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#141413] focus:border-[#B45309] focus:outline-none cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="bestsellers">Best Sellers</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Sidebar Filters */}
        <aside
          className={cn(
            'lg:col-span-3 space-y-6 rounded-2xl border border-[#141413]/10 bg-white p-5',
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold uppercase tracking-wider text-[#141413]">
              Filters
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#B45309] hover:underline cursor-pointer"
            >
              Reset all
            </button>
          </div>

          {!hideCategoryFilter && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
                Categories
              </h3>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={cn(
                    'w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                    selectedCategory === 'all'
                      ? 'bg-[#141413] text-[#FAF8F5]'
                      : 'text-[#141413] hover:bg-[#FAF8F5]'
                  )}
                >
                  <span>All Collections</span>
                  <span className="opacity-70">{products.length}</span>
                </button>
                {categories.map((cat) => {
                  const count = products.filter(
                    (p) => p.category?.slug === cat.slug
                  ).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={cn(
                        'w-full flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                        selectedCategory === cat.slug
                          ? 'bg-[#141413] text-[#FAF8F5]'
                          : 'text-[#141413] hover:bg-[#FAF8F5]'
                      )}
                    >
                      <span className="truncate">{cat.name}</span>
                      <span className="opacity-70">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Availability & Features */}
          <div className="space-y-2.5 pt-4 border-t border-[#141413]/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
              Availability &amp; Studio
            </h3>
            <label className="flex items-center gap-2.5 text-xs text-[#141413] cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#B45309]"
              />
              In Stock Only
            </label>
            <label className="flex items-center gap-2.5 text-xs text-[#141413] cursor-pointer">
              <input
                type="checkbox"
                checked={customizableOnly}
                onChange={(e) => setCustomizableOnly(e.target.checked)}
                className="h-4 w-4 rounded accent-[#B45309]"
              />
              Customizable Frames Only
            </label>
          </div>

          {/* Minimum Rating */}
          <div className="space-y-2.5 pt-4 border-t border-[#141413]/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C5A55]">
              Customer Rating
            </h3>
            <div className="space-y-1.5">
              {[0, 4, 4.5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setMinRating(rating)}
                  className={cn(
                    'w-full flex items-center justify-between rounded-lg px-3 py-1.5 text-xs transition-colors cursor-pointer',
                    minRating === rating
                      ? 'bg-[#FEF3C7] text-[#92400E] font-semibold'
                      : 'text-[#5C5A55] hover:bg-[#FAF8F5]'
                  )}
                >
                  <span>{rating === 0 ? 'All Ratings' : `${rating}★ & above`}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#141413]/10 bg-white p-12 text-center space-y-3">
              <p className="font-[family-name:var(--font-space-grotesk)] text-lg font-semibold text-[#141413]">
                No frames match your filters
              </p>
              <p className="text-sm text-[#5C5A55]">
                Try clearing your search query or adjusting the category and rating filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141413] px-5 py-2.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#B45309] transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const primaryImage =
                  product.images.find((i) => i.is_primary)?.url ??
                  product.images[0]?.url ??
                  '/images/products/cat-photo-frames.svg';
                const stock = getStockCount(product);
                const discountPct =
                  product.compare_at_price &&
                  product.compare_at_price > product.base_price
                    ? Math.round(
                        ((product.compare_at_price - product.base_price) /
                          product.compare_at_price) *
                          100
                      )
                    : null;

                return (
                  <Card
                    key={product.id}
                    hoverable
                    className="group flex flex-col bg-white"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative aspect-[5/6] bg-[#F2EFE9] overflow-hidden"
                    >
                      <Image
                        src={primaryImage}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        {product.is_bestseller && (
                          <Badge variant="dark">Bestseller</Badge>
                        )}
                        {product.is_new_arrival && (
                          <Badge variant="brass">New</Badge>
                        )}
                        {product.is_customizable && (
                          <Badge variant="brass">
                            <Sparkles className="h-3 w-3" /> Custom
                          </Badge>
                        )}
                        {discountPct && (
                          <Badge variant="sage">Save {discountPct}%</Badge>
                        )}
                      </div>
                      {stock === 0 && (
                        <div className="absolute inset-0 bg-[#141413]/45 flex items-center justify-center">
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#141413]">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-[#5C5A55]">
                          <span>{product.category?.name ?? 'Frames'}</span>
                          <span>
                            {product.variants[0]?.frame_material ?? 'Solid Teak'}
                          </span>
                        </div>
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="font-[family-name:var(--font-space-grotesk)] text-base font-semibold text-[#141413] group-hover:text-[#B45309] transition-colors line-clamp-1">
                            {product.name}
                          </h3>
                        </Link>
                        {product.short_description && (
                          <p className="text-xs text-[#5C5A55] line-clamp-2">
                            {product.short_description}
                          </p>
                        )}
                      </div>

                      <div className="pt-1 space-y-2.5">
                        <StarRating
                          rating={product.avg_rating}
                          count={product.review_count}
                        />
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#141413]/8">
                          <div className="flex items-baseline gap-2">
                            <span className="text-base font-bold text-[#141413]">
                              {formatINR(product.base_price)}
                            </span>
                            {product.compare_at_price && (
                              <span className="text-xs text-[#5C5A55] line-through">
                                {formatINR(product.compare_at_price)}
                              </span>
                            )}
                          </div>
                          <Link
                            href={
                              product.is_customizable
                                ? `/customize?product=${product.slug}`
                                : `/products/${product.slug}`
                            }
                            className="rounded-full bg-[#141413] px-3.5 py-1.5 text-xs font-medium text-[#FAF8F5] hover:bg-[#B45309] transition-colors"
                          >
                            {product.is_customizable ? 'Customize' : 'View'}
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
