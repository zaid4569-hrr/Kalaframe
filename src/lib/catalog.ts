import {
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
  FALLBACK_REVIEWS,
} from '@/data/catalog-fallback';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type {
  CategoryRow,
  InventoryRow,
  ProductImageRow,
  ProductVariantRow,
  ProductWithDetails,
  ReviewRow,
} from '@/types/database';

export type ProductSortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'bestsellers'
  | 'rating';

export interface ProductQueryOptions {
  categorySlug?: string;
  search?: string;
  sort?: ProductSortOption;
  inStockOnly?: boolean;
  minRating?: number;
  customizableOnly?: boolean;
  featuredOnly?: boolean;
  limit?: number;
  offset?: number;
}

export function getVariantAvailableStock(
  variant: ProductVariantRow & { inventory?: InventoryRow | null }
): number {
  if (!variant.inventory) return 10;
  return Math.max(
    0,
    (variant.inventory.quantity_available ?? 0) -
      (variant.inventory.quantity_reserved ?? 0)
  );
}

export function getProductTotalStock(product: ProductWithDetails): number {
  if (!product.variants || product.variants.length === 0) return 0;
  return product.variants.reduce(
    (sum, v) => sum + getVariantAvailableStock(v),
    0
  );
}

export function getPrimaryImage(product: ProductWithDetails): ProductImageRow | null {
  if (!product.images || product.images.length === 0) return null;
  return (
    product.images.find((img) => img.is_primary) ??
    [...product.images].sort((a, b) => a.sort_order - b.sort_order)[0] ??
    null
  );
}

export async function getCategories(): Promise<CategoryRow[]> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (!error && data && data.length > 0) {
          return data as CategoryRow[];
        }
      }
    } catch {
      // Fallback to static catalog
    }
  }
  return FALLBACK_CATEGORIES.filter((c) => c.is_active).sort(
    (a, b) => a.sort_order - b.sort_order
  );
}

export async function getCategoryBySlug(slug: string): Promise<CategoryRow | null> {
  const categories = await getCategories();
  return categories.find((c) => c.slug === slug) ?? null;
}

function filterAndSortProducts(
  products: ProductWithDetails[],
  options: ProductQueryOptions
): { items: ProductWithDetails[]; total: number } {
  let list = products.filter((p) => p.is_active);

  if (options.categorySlug && options.categorySlug !== 'all') {
    list = list.filter((p) => p.category?.slug === options.categorySlug);
  }

  if (options.search && options.search.trim().length > 0) {
    const q = options.search.trim().toLowerCase();
    list = list.filter((p) => {
      const hay = [
        p.name,
        p.short_description ?? '',
        p.description ?? '',
        p.category?.name ?? '',
        ...(p.tags ?? []),
        ...p.variants.map((v) => `${v.sku} ${v.title} ${v.frame_material ?? ''} ${v.frame_color ?? ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  if (options.inStockOnly) {
    list = list.filter((p) => getProductTotalStock(p) > 0);
  }

  if (typeof options.minRating === 'number' && options.minRating > 0) {
    list = list.filter((p) => p.avg_rating >= options.minRating!);
  }

  if (options.customizableOnly) {
    list = list.filter((p) => p.is_customizable);
  }

  if (options.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  const sort = options.sort ?? 'featured';
  list = [...list].sort((a, b) => {
    switch (sort) {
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

  const total = list.length;
  const offset = options.offset ?? 0;
  const limit = options.limit ?? total;
  const items = list.slice(offset, offset + limit);

  return { items, total };
}

export async function getProducts(
  options: ProductQueryOptions = {}
): Promise<{ items: ProductWithDetails[]; total: number }> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            variants:product_variants(
              *,
              inventory(*)
            ),
            images:product_images(*)
          `
          )
          .eq('is_active', true);

        if (!error && data && data.length > 0) {
          const normalized = (data as unknown as ProductWithDetails[]).map((p) => ({
            ...p,
            variants: (p.variants ?? []).map((v) => ({
              ...v,
              inventory: Array.isArray(v.inventory)
                ? (v.inventory[0] ?? null)
                : (v.inventory ?? null),
            })),
            images: (p.images ?? []).sort((a, b) => a.sort_order - b.sort_order),
          }));
          return filterAndSortProducts(normalized, options);
        }
      }
    } catch {
      // Fallback to static catalog
    }
  }

  return filterAndSortProducts(FALLBACK_PRODUCTS, options);
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('products')
          .select(
            `
            *,
            category:categories(*),
            variants:product_variants(
              *,
              inventory(*)
            ),
            images:product_images(*),
            reviews(*)
          `
          )
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle();

        if (!error && data) {
          const product = data as unknown as ProductWithDetails;
          return {
            ...product,
            variants: (product.variants ?? []).map((v) => ({
              ...v,
              inventory: Array.isArray(v.inventory)
                ? (v.inventory[0] ?? null)
                : (v.inventory ?? null),
            })),
            images: (product.images ?? []).sort((a, b) => a.sort_order - b.sort_order),
            reviews: (product.reviews ?? []).filter((r) => r.is_approved),
          };
        }
      }
    } catch {
      // Fallback to static catalog
    }
  }

  const product = FALLBACK_PRODUCTS.find((p) => p.slug === slug && p.is_active);
  if (!product) return null;

  const reviews: ReviewRow[] = FALLBACK_REVIEWS.filter(
    (r) => r.product_id === product.id && r.is_approved
  );

  return {
    ...product,
    reviews,
  };
}

export async function getRelatedProducts(
  product: ProductWithDetails,
  limit = 4
): Promise<ProductWithDetails[]> {
  const { items } = await getProducts();
  const sameCategory = items.filter(
    (p) => p.id !== product.id && p.category_id === product.category_id
  );
  if (sameCategory.length >= limit) {
    return sameCategory.slice(0, limit);
  }
  const others = items.filter(
    (p) => p.id !== product.id && p.category_id !== product.category_id
  );
  return [...sameCategory, ...others].slice(0, limit);
}
