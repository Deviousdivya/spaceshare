/**
 * Small sliding-window limiter. In-memory per serverless instance: it blunts bursts and abuse
 * but is not a global quota. Swap the Map for Redis/Upstash when running many instances.
 */
const hits = new Map<string, number[]>();

/** In-memory sliding-window limit on how often a key may act. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return true;
}
