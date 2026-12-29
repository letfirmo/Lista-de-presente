interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

const buckets = new Map<string, RateLimitEntry>();
const MAX_BUCKETS = 1000;

function extractFirstIp(headerValue: string | null): string | null {
  if (!headerValue) {
    return null;
  }

  const firstIp = headerValue.split(',')[0]?.trim();
  return firstIp && firstIp.length > 0 ? firstIp : null;
}

export function getClientIp(request: Request): string {
  const vercelForwardedFor = extractFirstIp(
    request.headers.get('x-vercel-forwarded-for')
  );
  if (vercelForwardedFor) {
    return vercelForwardedFor;
  }

  const realIp = extractFirstIp(request.headers.get('x-real-ip'));
  if (realIp) {
    return realIp;
  }

  const forwardedFor = extractFirstIp(request.headers.get('x-forwarded-for'));
  if (forwardedFor) {
    return forwardedFor;
  }

  return 'unknown';
}

function evictExpiredOrOldestBuckets(windowStart: number): void {
  for (const [key, entry] of buckets.entries()) {
    const recent = entry.timestamps.filter((ts) => ts > windowStart);
    if (recent.length === 0) {
      buckets.delete(key);
    } else {
      entry.timestamps = recent;
    }
  }

  while (buckets.size >= MAX_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey === undefined) {
      break;
    }
    buckets.delete(oldestKey);
  }
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;
  const existingEntry = buckets.get(bucketKey);

  if (!existingEntry && buckets.size >= MAX_BUCKETS) {
    evictExpiredOrOldestBuckets(windowStart);
  }

  const entry = existingEntry ?? { timestamps: [] };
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
