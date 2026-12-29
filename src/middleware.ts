import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import {
  checkRateLimit,
  getClientIp,
  rateLimitHeaders,
  resolveRateLimitTier,
} from '@/lib/security/rate-limit';

/**
 * Builds a strict Content-Security-Policy header compatible with Next.js,
 * Supabase, Firebase, Razorpay Checkout, Google Analytics 4, and Meta Pixel.
 */
function buildContentSecurityPolicy(): string {
  const isDev = process.env.NODE_ENV !== 'production';

  const directives: Record<string, string[]> = {
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      "'unsafe-inline'",
      ...(isDev ? ["'unsafe-eval'"] : []),
      'https://checkout.razorpay.com',
      'https://www.googletagmanager.com',
      'https://www.google-analytics.com',
      'https://connect.facebook.net',
    ],
    'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https://*.supabase.co',
      'https://*.supabase.in',
      'https://firebasestorage.googleapis.com',
      'https://www.google-analytics.com',
      'https://www.facebook.com',
    ],
    'font-src': ["'self'", 'data:', 'https://fonts.gstatic.com'],
    'connect-src': [
      "'self'",
      'https://*.supabase.co',
      'wss://*.supabase.co',
      'https://*.googleapis.com',
      'https://*.firebaseio.com',
      'https://api.razorpay.com',
      'https://lumberjack.razorpay.com',
      'https://www.google-analytics.com',
      'https://analytics.google.com',
      ...(isDev ? ['ws://localhost:*', 'http://localhost:*'] : []),
    ],
    'frame-src': [
      "'self'",
      'https://api.razorpay.com',
      'https://checkout.razorpay.com',
    ],
    'object-src': ["'none'"],
    'base-uri': ["'self'"],
    'form-action': ["'self'", 'https://api.razorpay.com'],
    'frame-ancestors': ["'none'"],
    ...(isDev ? {} : { 'upgrade-insecure-requests': [] }),
  };

  return Object.entries(directives)
    .map(([key, values]) => (values.length > 0 ? `${key} ${values.join(' ')}` : key))
    .join('; ');
}

function applySecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('Content-Security-Policy', buildContentSecurityPolicy());
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(self "https://checkout.razorpay.com")'
  );
  response.headers.set('X-XSS-Protection', '0');
  response.headers.set('X-DNS-Prefetch-Control', 'on');

  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=63072000; includeSubDomains; preload'
    );
  }

  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Rate-limit enforcement on /api/* (exempt /api/health for load balancer probes)
  if (pathname.startsWith('/api/') && pathname !== '/api/health') {
    const clientIp = getClientIp(request);
    const tier = resolveRateLimitTier(pathname);
    const rl = await checkRateLimit(`${clientIp}:${tier}`, tier);
    const rlHeaders = rateLimitHeaders(rl);

    if (!rl.success) {
      const blocked = NextResponse.json(
        {
          error: 'Too many requests. Please slow down and try again shortly.',
          code: 'RATE_LIMIT_EXCEEDED',
          retryAfter: rl.retryAfter,
        },
        { status: 429 }
      );
      for (const [key, value] of Object.entries(rlHeaders)) {
        blocked.headers.set(key, value);
      }
      return applySecurityHeaders(blocked);
    }

    // Continue and attach rate-limit headers to response
    const response = NextResponse.next({ request });
    for (const [key, value] of Object.entries(rlHeaders)) {
      response.headers.set(key, value);
    }
    return applySecurityHeaders(response);
  }

  // 2. Supabase session refresh for page & non-API routes
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    });

    // Refresh session if expired — safe no-op for anonymous visitors
    await supabase.auth.getUser().catch(() => null);
  }

  return applySecurityHeaders(response);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico
     * - static assets (svg, png, jpg, jpeg, gif, webp, ico, woff2)
     */
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2)$).*)',
  ],
};
