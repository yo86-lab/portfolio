export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterMs: number }

export interface RateLimitOptions {
  limit: number
  windowMs: number
  now?: () => number
}

export type RateLimiter = (key: string, cost?: number) => RateLimitResult

export function createRateLimiter({
  limit,
  windowMs,
  now = Date.now,
}: RateLimitOptions): RateLimiter {
  const hits = new Map<string, number[]>()

  const forgetExpired = (time: number) => {
    for (const [key, times] of hits) {
      const recent = times.filter((hitTime) => time - hitTime < windowMs)
      if (recent.length > 0) hits.set(key, recent)
      else hits.delete(key)
    }
  }

  return (key, cost = 1) => {
    const time = now()
    forgetExpired(time)
    const recent = hits.get(key) ?? []

    const excess = recent.length + cost - limit

    if (excess > 0) {
      const lastBlockingHit = recent.at(excess - 1) ?? time
      return {
        allowed: false,
        retryAfterMs: windowMs - (time - lastBlockingHit),
      }
    }

    hits.set(key, [...recent, ...Array<number>(cost).fill(time)])
    return { allowed: true }
  }
}
