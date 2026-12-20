import Redis from "ioredis";

interface MemoryEntry {
  value: string;
  expiresAt: number;
}

const globalForRedis = globalThis as unknown as {
  redisClient: Redis | null | undefined;
  memoryCache: Map<string, MemoryEntry> | undefined;
};

function getMemoryCache(): Map<string, MemoryEntry> {
  if (!globalForRedis.memoryCache) {
    globalForRedis.memoryCache = new Map<string, MemoryEntry>();
  }
  return globalForRedis.memoryCache;
}

function getRedisClient(): Redis | null {
  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;

  if (globalForRedis.redisClient !== undefined) {
    return globalForRedis.redisClient;
  }

  try {
    const isTls = url.startsWith("rediss://");
    const client = new Redis(url, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      enableReadyCheck: false,
      lazyConnect: true,
      connectTimeout: 1200,
      commandTimeout: 1200,
      retryStrategy: () => null,
      ...(isTls ? { tls: {} } : {}),
    });

    client.on("error", () => {
      // Suppress unhandled error events; callers degrade gracefully to memory cache.
    });

    globalForRedis.redisClient = client;
    return client;
  } catch {
    globalForRedis.redisClient = null;
    return null;
  }
}

async function getReadyRedis(): Promise<Redis | null> {
  const redis = getRedisClient();
  if (!redis) return null;
  if (redis.status === "end" || redis.status === "close") return null;
  if (redis.status === "wait") {
    await redis.connect();
  }
  return redis;
}

export async function cacheGet(key: string): Promise<{ value: string | null; backend: "redis" | "memory" }> {
  try {
    const redis = await getReadyRedis();
    if (redis) {
      const val = await redis.get(key);
      return { value: val, backend: "redis" };
    }
  } catch {
    // Fall through to in-memory cache
  }

  const entry = getMemoryCache().get(key);
  if (!entry) return { value: null, backend: "memory" };
  if (Date.now() > entry.expiresAt) {
    getMemoryCache().delete(key);
    return { value: null, backend: "memory" };
  }
  return { value: entry.value, backend: "memory" };
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<"redis" | "memory"> {
  try {
    const redis = await getReadyRedis();
    if (redis) {
      await redis.set(key, value, "EX", ttlSeconds);
      return "redis";
    }
  } catch {
    // Fall through to in-memory cache
  }

  getMemoryCache().set(key, {
    value,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
  return "memory";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
  backend: "redis" | "memory";
}

export async function checkRateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  try {
    const redis = await getReadyRedis();
    if (redis) {
      const count = await redis.incr(key);
      if (count === 1) {
        await redis.expire(key, windowSeconds);
      }
      const ttl = await redis.ttl(key);
      return {
        allowed: count <= limit,
        remaining: Math.max(0, limit - count),
        resetInSeconds: ttl > 0 ? ttl : windowSeconds,
        backend: "redis",
      };
    }
  } catch {
    // Fall through to in-memory limiter
  }

  const now = Date.now();
  const cache = getMemoryCache();
  const entry = cache.get(key);
  if (!entry || now > entry.expiresAt) {
    cache.set(key, { value: "1", expiresAt: now + windowSeconds * 1000 });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetInSeconds: windowSeconds,
      backend: "memory",
    };
  }

  const nextCount = Number.parseInt(entry.value, 10) + 1;
  entry.value = String(nextCount);
  cache.set(key, entry);

  return {
    allowed: nextCount <= limit,
    remaining: Math.max(0, limit - nextCount),
    resetInSeconds: Math.max(1, Math.ceil((entry.expiresAt - now) / 1000)),
    backend: "memory",
  };
}
