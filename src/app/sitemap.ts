import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import {
  FALLBACK_BLOG_POSTS,
  FALLBACK_CATEGORIES,
  FALLBACK_PRODUCTS,
} from '@/data/catalog-fallback';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://kalaframe.in';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/customize`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/policies/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/policies/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/policies/shipping`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/policies/refunds`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE_URL}/policies/returns`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ];

  let categories = FALLBACK_CATEGORIES.map((c) => ({
    slug: c.slug,
    updatedAt: c.updated_at,
  }));
  let products = FALLBACK_PRODUCTS.map((p) => ({
    slug: p.slug,
    updatedAt: p.updated_at,
  }));
  let posts = FALLBACK_BLOG_POSTS.map((b) => ({
    slug: b.slug,
    updatedAt: b.updated_at,
  }));

  try {
    const supabase = await createClient();
    if (supabase) {
      const [catRes, prodRes, blogRes] = await Promise.all([
        supabase
          .from('categories')
          .select('slug, updated_at')
          .eq('is_active', true),
        supabase
          .from('products')
          .select('slug, updated_at')
          .eq('is_active', true),
        supabase
          .from('blog_posts')
          .select('slug, updated_at')
          .eq('is_published', true),
      ]);

      if (catRes.data?.length) {
        categories = catRes.data.map((c) => ({
          slug: c.slug,
          updatedAt: c.updated_at,
        }));
      }
      if (prodRes.data?.length) {
        products = prodRes.data.map((p) => ({
          slug: p.slug,
          updatedAt: p.updated_at,
        }));
      }
      if (blogRes.data?.length) {
        posts = blogRes.data.map((b) => ({
          slug: b.slug,
          updatedAt: b.updated_at,
        }));
      }
    }
  } catch {
    // Fallback data already initialized above
  }

  const categoryEntries: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/categories/${c.slug}`,
    lastModified: new Date(c.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(p.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const blogEntries: MetadataRoute.Sitemap = posts.map((b) => ({
    url: `${SITE_URL}/blog/${b.slug}`,
    lastModified: new Date(b.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.65,
  }));

  return [...staticRoutes, ...categoryEntries, ...productEntries, ...blogEntries];
}
