import { NextResponse } from 'next/server';
import { FALLBACK_REVIEWS } from '@/data/catalog-fallback';
import { getOptionalUser } from '@/lib/security/auth-guard';
import { checkRateLimit, getClientIp, rateLimitHeaders } from '@/lib/security/rate-limit';
import { sanitizeText, verifyCsrfOrigin } from '@/lib/security/sanitize';
import { createReviewSchema, parseWithSchema, uuidSchema } from '@/lib/security/validation';
import { createClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import type { ReviewRow } from '@/types/database';

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = await checkRateLimit(`reviews:get:${ip}`, 'api');
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');

  if (productId) {
    const parsedId = uuidSchema.safeParse(productId);
    if (!parsedId.success) {
      return NextResponse.json({ error: 'Invalid productId' }, { status: 400 });
    }
  }

  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase) {
        let query = supabase
          .from('reviews')
          .select('*')
          .eq('is_approved', true)
          .order('created_at', { ascending: false });

        if (productId) {
          query = query.eq('product_id', productId);
        }

        const { data, error } = await query;
        if (!error && data) {
          return NextResponse.json(
            { reviews: data as ReviewRow[] },
            { headers: rateLimitHeaders(rl) }
          );
        }
      }
    } catch {
      // Fallback to static reviews
    }
  }

  const filtered = FALLBACK_REVIEWS.filter(
    (r) => r.is_approved && (!productId || r.product_id === productId)
  );

  return NextResponse.json(
    { reviews: filtered },
    { headers: rateLimitHeaders(rl) }
  );
}

export async function POST(request: Request) {
  const csrf = verifyCsrfOrigin(request);
  if (!csrf.valid) {
    return NextResponse.json(
      { error: csrf.reason ?? 'Invalid origin' },
      { status: 403 }
    );
  }

  const ip = getClientIp(request);
  const authUser = await getOptionalUser();
  const rl = await checkRateLimit(
    `reviews:post:${authUser?.userId ?? ip}`,
    'api'
  );
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many review submissions. Please try again later.' },
      { status: 429, headers: rateLimitHeaders(rl) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = parseWithSchema(createReviewSchema, body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', details: parsed.errors },
      { status: 400, headers: rateLimitHeaders(rl) }
    );
  }

  const rawBody = body as Record<string, unknown>;
  const reviewerName = sanitizeText(
    typeof rawBody.reviewerName === 'string' && rawBody.reviewerName.trim()
      ? rawBody.reviewerName
      : authUser?.user.user_metadata?.full_name || 'KalaFrame Customer',
    80
  );
  const reviewerCity =
    typeof rawBody.reviewerCity === 'string' && rawBody.reviewerCity.trim()
      ? sanitizeText(rawBody.reviewerCity, 60)
      : null;

  const cleanTitle = sanitizeText(parsed.data.title, 120);
  const cleanComment = sanitizeText(parsed.data.comment, 2000);

  if (isSupabaseServerConfigured()) {
    try {
      const supabase = await createClient();
      if (supabase && authUser) {
        const { data, error } = await supabase
          .from('reviews')
          .insert({
            product_id: parsed.data.productId,
            user_id: authUser.userId,
            order_id: parsed.data.orderId ?? null,
            reviewer_name: reviewerName,
            reviewer_city: reviewerCity,
            rating: parsed.data.rating,
            title: cleanTitle,
            comment: cleanComment,
            image_urls: parsed.data.images ?? [],
            is_verified_purchase: Boolean(parsed.data.orderId),
            is_approved: false,
          })
          .select()
          .single();

        if (!error && data) {
          return NextResponse.json(
            {
              review: data,
              message: 'Thank you! Your review has been submitted for moderation.',
            },
            { status: 201, headers: rateLimitHeaders(rl) }
          );
        }
      }
    } catch {
      // Fallback below
    }
  }

  const simulatedReview: ReviewRow = {
    id: crypto.randomUUID(),
    product_id: parsed.data.productId,
    user_id: authUser?.userId ?? null,
    order_id: parsed.data.orderId ?? null,
    reviewer_name: reviewerName,
    reviewer_city: reviewerCity,
    rating: parsed.data.rating,
    title: cleanTitle,
    comment: cleanComment,
    image_urls: parsed.data.images ?? [],
    is_verified_purchase: Boolean(parsed.data.orderId),
    is_approved: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return NextResponse.json(
    {
      review: simulatedReview,
      message: 'Thank you! Your review has been recorded.',
    },
    { status: 201, headers: rateLimitHeaders(rl) }
  );
}
