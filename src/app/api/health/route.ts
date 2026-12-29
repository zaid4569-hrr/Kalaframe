import { NextResponse, type NextRequest } from 'next/server';

type DependencyStatus = 'ok' | 'degraded' | 'unconfigured';

interface CheckResult {
  status: DependencyStatus;
  latencyMs?: number;
  detail?: string;
}

const PROCESS_STARTED_AT = Date.now();

async function checkSupabase(): Promise<CheckResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return { status: 'unconfigured', detail: 'Supabase env vars not set' };
  }

  const start = performance.now();
  try {
    const res = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/health`, {
      method: 'GET',
      headers: { apikey: anonKey },
      signal: AbortSignal.timeout(3000),
      cache: 'no-store',
    });
    const latencyMs = Math.round(performance.now() - start);
    if (res.ok) {
      return { status: 'ok', latencyMs };
    }
    return { status: 'degraded', latencyMs, detail: `HTTP ${res.status}` };
  } catch (err) {
    return {
      status: 'degraded',
      latencyMs: Math.round(performance.now() - start),
      detail: err instanceof Error ? err.message : 'Connection failed',
    };
  }
}

async function checkRedis(): Promise<CheckResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return {
      status: 'unconfigured',
      detail: 'Using in-memory LRU fallback',
    };
  }

  const start = performance.now();
  try {
    const res = await fetch(`${url.replace(/\/+$/, '')}/ping`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(2000),
      cache: 'no-store',
    });
    const latencyMs = Math.round(performance.now() - start);
    if (res.ok) {
      return { status: 'ok', latencyMs };
    }
    return { status: 'degraded', latencyMs, detail: `HTTP ${res.status}` };
  } catch (err) {
    return {
      status: 'degraded',
      latencyMs: Math.round(performance.now() - start),
      detail: err instanceof Error ? err.message : 'Connection failed',
    };
  }
}

/**
 * Load balancer health & readiness check endpoint.
 * GET /api/health
 * GET /api/health?strict=true (returns 503 if any configured dependency is degraded)
 */
export async function GET(request: NextRequest) {
  const strict = request.nextUrl.searchParams.get('strict') === 'true';

  const [supabase, redis] = await Promise.all([checkSupabase(), checkRedis()]);

  const hasDegraded =
    supabase.status === 'degraded' || redis.status === 'degraded';
  const overallStatus = hasDegraded ? 'degraded' : 'ok';
  const httpStatus = strict && hasDegraded ? 503 : 200;

  const memoryUsage =
    typeof process !== 'undefined' && typeof process.memoryUsage === 'function'
      ? Math.round(process.memoryUsage().rss / (1024 * 1024))
      : undefined;

  return NextResponse.json(
    {
      status: overallStatus,
      service: 'kalaframe-storefront',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - PROCESS_STARTED_AT) / 1000),
      memoryRssMb: memoryUsage,
      checks: {
        supabase,
        rateLimiterRedis: redis,
      },
    },
    {
      status: httpStatus,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        Pragma: 'no-cache',
      },
    }
  );
}

export async function HEAD() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
