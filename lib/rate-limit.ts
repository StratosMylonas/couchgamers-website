/**
 * Fixed-window rate limiter kept in memory. On serverless hosts each instance
 * has its own memory, so this is a best-effort first line of defence; pair it
 * with Turnstile (and optionally Vercel Firewall rules) in production.
 */
interface Bucket {
  count: number;
  resetAt: number;
}

export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const buckets = new Map<string, Bucket>();

  return function check(key: string, now = Date.now()): { allowed: boolean; retryAfter: number } {
    if (buckets.size > 5000) {
      for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
    }
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfter: 0 };
    }
    bucket.count += 1;
    return { allowed: bucket.count <= limit, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
  };
}
