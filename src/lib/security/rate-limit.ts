/**
 * Sliding-Window / Token-Bucket Rate Limiter
 *
 * Supports Upstash Redis REST API in production for distributed multi-instance
 * rate limiting, with an automatic in-memory LRU fallback for local development
 * or when Redis credentials are not configured.
 */

export type RateLimitTier =
  | 'auth'
  | 'upload'
  | 'checkout'
  | 'payment'
  | 'webhook'
  | 'api';

export interface RateLimitConfig {
  /** Maximum number of requests allowed in the window */
  limit: number;
  /** Window duration in seconds */
  windowSeconds: number;
  /** Key prefix for namespacing */
  prefix: string;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Unix timestamp in seconds when the current window resets */
  reset: number;
  /** Seconds until the client can retry (0 if allowed) */
  retryAfter: number;
  tier: RateLimitTier;
  backend: 'upstash' | 'memory';
}

export const RATE_LIMIT_TIERS: Record<RateLimitTier, RateLimitConfig> = {
  auth: {
    limit: 10,
    windowSeconds: 60,
    prefix: 'rl:auth',
  },
  upload: {
    limit: 15,
    windowSeconds: 60,
    prefix: 'rl:upload',
  },
  checkout: {
    limit: 20,
    windowSeconds: 60,
    prefix: 'rl:checkout',
  },
  payment: {
    limit: 15,
    windowSeconds: 60,
    prefix: 'rl:payment',
  },
  webhook: {
    limit: 120,
    windowSeconds: 60,
    prefix: 'rl:webhook',
  },
  api: {
    limit: 100,
    windowSeconds: 60,
    prefix: 'rl:api',
  },
};

interface MemoryBucket {
  timestamps: number[];
  lastAccess: number;
}

const MAX_MEMORY_ENTRIES = 10_000;
const memoryStore = new Map<string, MemoryBucket>();

/**
 * Evicts the least recently used entries if the in-memory store exceeds capacity.
 */
function evictLruIfNeeded(): void {
  if (memoryStore.size < MAX_MEMORY_ENTRIES) {
    return;
  }
  const entriesToDelete = Math.ceil(MAX_MEMORY_ENTRIES * 0.1);
  let deleted = 0;
  for (const key of memoryStore.keys()) {
    memoryStore.delete(key);
    deleted++;
    if (deleted >= entriesToDelete) {
      break;
    }
  }
}

/**
 * Sliding-window rate limit check using in-memory LRU map.
 */
function checkMemoryRateLimit(
  key: string,
  config: RateLimitConfig,
  tier: RateLimitTier
): RateLimitResult {
  const nowMs = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const windowStart = nowMs - windowMs;

  let bucket = memoryStore.get(key);
  if (bucket) {
    // Refresh LRU order by re-inserting
    memoryStore.delete(key);
  } else {
    evictLruIfNeeded();
    bucket = { timestamps: [], lastAccess: nowMs };
  }

  // Prune timestamps outside the sliding window
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > windowStart);
  bucket.lastAccess = nowMs;

  const currentCount = bucket.timestamps.length;
  const oldestTimestamp = bucket.timestamps[0] ?? nowMs;
  const reset = Math.ceil((oldestTimestamp + windowMs) / 1000);

  if (currentCount >= config.limit) {
    memoryStore.set(key, bucket);
    const retryAfter = Math.max(1, Math.ceil((oldestTimestamp + windowMs - nowMs) / 1000));
    return {
      success: false,
      limit: config.limit,
      remaining: 0,
      reset,
      retryAfter,
      tier,
      backend: 'memory',
    };
  }

  bucket.timestamps.push(nowMs);
  memoryStore.set(key, bucket);

  return {
    success: true,
    limit: config.limit,
    remaining: Math.max(0, config.limit - bucket.timestamps.length),
    reset: Math.ceil((nowMs + windowMs) / 1000),
    retryAfter: 0,
    tier,
    backend: 'memory',
  };
}

/**
 * Sliding-window rate limit check via Upstash Redis REST pipeline.
 * Uses ZREMRANGEBYSCORE + ZADD + ZCARD + EXPIRE atomically.
 */
async function checkUpstashRateLimit(
  key: string,
  config: RateLimitConfig,
  tier: RateLimitTier,
  restUrl: string,
  restToken: string
): Promise<RateLimitResult> {
  const nowMs = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const windowStart = nowMs - windowMs;
  const member = `${nowMs}:${Math.random().toString(36).slice(2, 10)}`;

  const pipelineUrl = `${restUrl.replace(/\/+$/, '')}/pipeline`;
  const commands = [
    ['ZREMRANGEBYSCORE', key, '0', String(windowStart)],
    ['ZADD', key, String(nowMs), member],
    ['ZCARD', key],
    ['EXPIRE', key, String(config.windowSeconds + 1)],
  ];

  const response = await fetch(pipelineUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${restToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Upstash Redis HTTP ${response.status}`);
  }

  const results = (await response.json()) as Array<{ result?: number; error?: string }>;
  const count = Number(results?.[2]?.result ?? 0);
  const reset = Math.ceil((nowMs + windowMs) / 1000);
  const allowed = count <= config.limit;

  return {
    success: allowed,
    limit: config.limit,
    remaining: Math.max(0, config.limit - count),
    reset,
    retryAfter: allowed ? 0 : config.windowSeconds,
    tier,
    backend: 'upstash',
  };
}

/**
 * Checks rate limit for a given identifier (e.g., IP address or userId) and tier.
 * Automatically uses Upstash Redis REST when configured, falling back to
 * in-memory LRU if Upstash env vars are absent or unreachable.
 */
export async function checkRateLimit(
  identifier: string,
  tier: RateLimitTier = 'api',
  customConfig?: Partial<RateLimitConfig>
): Promise<RateLimitResult> {
  const baseConfig = RATE_LIMIT_TIERS[tier];
  const config: RateLimitConfig = {
    ...baseConfig,
    ...customConfig,
  };

  const sanitizedId = identifier.replace(/[^a-zA-Z0-9._:-]/g, '_').slice(0, 128) || 'anonymous';
  const key = `${config.prefix}:${sanitizedId}`;

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      return await checkUpstashRateLimit(key, config, tier, upstashUrl, upstashToken);
    } catch {
      // Fail open to in-memory LRU fallback so transient Redis issues don't take down the site
      return checkMemoryRateLimit(key, config, tier);
    }
  }

  return checkMemoryRateLimit(key, config, tier);
}

/**
 * Extracts the client IP address from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const cfIp = request.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  return '127.0.0.1';
}

/**
 * Maps an API pathname to the appropriate rate-limit tier.
 */
export function resolveRateLimitTier(pathname: string): RateLimitTier {
  if (pathname.startsWith('/api/auth')) return 'auth';
  if (pathname.startsWith('/api/upload') || pathname.startsWith('/api/customizer/upload')) {
    return 'upload';
  }
  if (pathname.startsWith('/api/checkout')) return 'checkout';
  if (pathname.startsWith('/api/payments') || pathname.startsWith('/api/payment')) {
    return 'payment';
  }
  if (pathname.startsWith('/api/webhooks') || pathname.startsWith('/api/webhook')) {
    return 'webhook';
  }
  return 'api';
}

/**
 * Formats standard X-RateLimit-* and Retry-After headers.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(result.reset),
    'X-RateLimit-Policy': `${result.limit};w=${RATE_LIMIT_TIERS[result.tier].windowSeconds}`,
  };

  if (!result.success && result.retryAfter > 0) {
    headers['Retry-After'] = String(result.retryAfter);
  }

  return headers;
}
