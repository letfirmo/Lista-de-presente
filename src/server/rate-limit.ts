interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const buckets = new Map<string, RateLimitEntry>();
const CLEANUP_THRESHOLD = 2000;

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }

  return 'unknown';
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (buckets.size > CLEANUP_THRESHOLD) {
    for (const [key, entry] of buckets.entries()) {
      const recent = entry.timestamps.filter((ts) => ts > windowStart);
      if (recent.length === 0) {
        buckets.delete(key);
      } else {
        entry.timestamps = recent;
      }
    }
  }

  const entry = buckets.get(bucketKey) ?? { timestamps: [] };
  const recentTimestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (recentTimestamps.length >= limit) {
    const oldest = recentTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    entry.timestamps = recentTimestamps;
    buckets.set(bucketKey, entry);
    return { allowed: false, retryAfterSeconds };
  }

  recentTimestamps.push(now);
  entry.timestamps = recentTimestamps;
  buckets.set(bucketKey, entry);

  return { allowed: true, retryAfterSeconds: 0 };
}
