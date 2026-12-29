import { NextResponse } from 'next/server';
import { getProductBySlug, getRelatedProducts } from '@/lib/catalog';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/security/rate-limit';

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`product-detail:${ip}`, 'api');
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9-]+$/i.test(slug)) {
    return NextResponse.json({ error: 'Invalid product slug' }, { status: 400 });
  }

  const product = await getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  const related = await getRelatedProducts(product, 4);

  return NextResponse.json(
    { product, related },
    { headers: rateLimitHeaders(rl) }
  );
}
