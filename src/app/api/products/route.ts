import { NextResponse } from 'next/server';
import { getProducts, type ProductSortOption } from '@/lib/catalog';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/security/rate-limit';

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`products:${ip}`, 'api');
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const { searchParams } = new URL(request.url);
  const categorySlug = searchParams.get('category') ?? undefined;
  const search = searchParams.get('search') ?? undefined;
  const sort = (searchParams.get('sort') as ProductSortOption | null) ?? 'featured';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const customizableOnly = searchParams.get('customizable') === 'true';
  const featuredOnly = searchParams.get('featured') === 'true';
  const minRatingRaw = Number(searchParams.get('minRating'));
  const minRating = Number.isFinite(minRatingRaw) && minRatingRaw > 0 ? minRatingRaw : undefined;
  const limitRaw = Number(searchParams.get('limit'));
  const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 100) : undefined;
  const offsetRaw = Number(searchParams.get('offset'));
  const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? offsetRaw : 0;

  const { items, total } = await getProducts({
    categorySlug,
    search,
    sort,
    inStockOnly,
    minRating,
    customizableOnly,
    featuredOnly,
    limit,
    offset,
  });

  return NextResponse.json(
    {
      products: items,
      total,
      offset,
      limit: limit ?? total,
    },
    {
      headers: rateLimitHeaders(rl),
    }
  );
}
