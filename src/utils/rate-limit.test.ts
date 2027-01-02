import { describe, expect, it } from 'vitest'

import { createRateLimiter } from './rate-limit'

function clock(start = 0) {
  let time = start
  return {
    now: () => time,
    advance: (ms: number) => {
      time += ms
    },
  }
}

describe('createRateLimiter', () => {
  it('allows hits up to the limit, then refuses with the time left', () => {
    const { now, advance } = clock()
    const hit = createRateLimiter({ limit: 2, windowMs: 1000, now })

    expect(hit('1.2.3.4')).toEqual({ allowed: true })
    advance(300)
    expect(hit('1.2.3.4')).toEqual({ allowed: true })
    advance(200)
    expect(hit('1.2.3.4')).toEqual({ allowed: false, retryAfterMs: 500 })
  })

  it('counts each key separately', () => {
    const { now } = clock()
    const hit = createRateLimiter({ limit: 1, windowMs: 1000, now })

    expect(hit('a')).toEqual({ allowed: true })
    expect(hit('b')).toEqual({ allowed: true })
    expect(hit('a')).toMatchObject({ allowed: false })
  })

  it('allows hits again once the window has passed', () => {
    const { now, advance } = clock()
    const hit = createRateLimiter({ limit: 1, windowMs: 1000, now })

    hit('a')
    advance(999)
    expect(hit('a')).toMatchObject({ allowed: false })
    advance(1)
    expect(hit('a')).toEqual({ allowed: true })
  })

  it('keeps the recent hits of other keys while forgetting expired ones', () => {
    const { now, advance } = clock()
    const hit = createRateLimiter({ limit: 1, windowMs: 1000, now })

    hit('old')
    advance(600)
    hit('recent')
    advance(500)

    expect(hit('old')).toEqual({ allowed: true })
    expect(hit('recent')).toEqual({ allowed: false, retryAfterMs: 500 })
  })

  it('counts a hit as many times as its cost', () => {
    const { now } = clock()
    const hit = createRateLimiter({ limit: 3, windowMs: 1000, now })

    expect(hit('a', 3)).toEqual({ allowed: true })
    expect(hit('a')).toMatchObject({ allowed: false })
  })

  it('refuses a costly hit until enough earlier hits have expired', () => {
    const { now, advance } = clock()
    const hit = createRateLimiter({ limit: 3, windowMs: 1000, now })

    hit('a')
    advance(200)
    hit('a')
    advance(200)

    expect(hit('a', 3)).toEqual({ allowed: false, retryAfterMs: 800 })
    expect(hit('a')).toEqual({ allowed: true })
  })

  it('always refuses a hit that costs more than the limit', () => {
    const { now } = clock()
    const hit = createRateLimiter({ limit: 3, windowMs: 1000, now })

    expect(hit('a', 4)).toEqual({ allowed: false, retryAfterMs: 1000 })
  })

  it('uses the system clock by default', () => {
    const hit = createRateLimiter({ limit: 1, windowMs: 60_000 })

    expect(hit('a')).toEqual({ allowed: true })
    expect(hit('a')).toMatchObject({ allowed: false })
  })
})
