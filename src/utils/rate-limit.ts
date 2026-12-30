export type RateLimitResult =
  { allowed: true } | { allowed: false; retryAfterMs: number }

export interface RateLimitOptions {
  limit: number
  windowMs: number
  now?: () => number
}

export type RateLimiter = (key: string) => RateLimitResult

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

  return (key) => {
    const time = now()
    forgetExpired(time)
    const recent = hits.get(key) ?? []

    if (recent.length >= limit) {
      return {
        allowed: false,
        retryAfterMs: windowMs - (time - Math.min(...recent)),
      }
    }

    hits.set(key, [...recent, time])
    return { allowed: true }
  }
}
