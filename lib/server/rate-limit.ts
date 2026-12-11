import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { env } from "./env";

const redis =
  env.upstashUrl && env.upstashToken ? new Redis({ url: env.upstashUrl, token: env.upstashToken }) : null;
const limiters = new Map<string, Ratelimit>();
const memory = new Map<string, { count: number; reset: number }>();

/**
 * Sliding-window rate limit per key (brief §6.6). Upstash in production; an in-memory
 * window in development so the behaviour is testable locally.
 */
export async function rateLimit(bucket: string, id: string, limit: number, windowSeconds: number) {
  if (redis) {
    const key = `${bucket}:${limit}:${windowSeconds}`;
    let rl = limiters.get(key);
    if (!rl) {
      rl = new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s`),
        prefix: `rl:${bucket}`,
      });
      limiters.set(key, rl);
    }
    const r = await rl.limit(id);
    return { ok: r.success, remaining: r.remaining };
  }
  const k = `${bucket}:${id}`;
  const now = Date.now();
  const cur = memory.get(k);
  if (!cur || cur.reset < now) {
    memory.set(k, { count: 1, reset: now + windowSeconds * 1000 });
    return { ok: true, remaining: limit - 1 };
  }
  cur.count++;
  return { ok: cur.count <= limit, remaining: Math.max(0, limit - cur.count) };
}

export function clientIp(req: Request) {
  return (
    req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous"
  );
}
