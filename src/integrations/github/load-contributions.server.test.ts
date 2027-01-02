import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { loadContributions } from './load-contributions.server'

const { env } = vi.hoisted(() => ({
  env: { GITHUB_TOKEN: undefined as string | undefined },
}))

vi.mock('#/env', () => ({ env }))

const calendar = { totalContributions: 7, weeks: [] }

describe('loadContributions', () => {
  const fetch = vi.fn<typeof globalThis.fetch>()

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', fetch)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('does not call GitHub without a token', async () => {
    await expect(loadContributions()).resolves.toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('retries one minute after a failure, then keeps the answer for an hour', async () => {
    env.GITHUB_TOKEN = 'secret'
    fetch.mockResolvedValueOnce(new Response(null, { status: 502 }))
    fetch.mockImplementation(async () =>
      Response.json({
        data: {
          viewer: {
            contributionsCollection: { contributionCalendar: calendar },
          },
        },
      }),
    )

    await expect(loadContributions()).resolves.toBeNull()
    vi.advanceTimersByTime(59_000)
    await expect(loadContributions()).resolves.toBeNull()
    expect(fetch).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(1_000)
    await expect(loadContributions()).resolves.toMatchObject({ total: 7 })
    vi.advanceTimersByTime(59 * 60_000)
    await loadContributions()
    expect(fetch).toHaveBeenCalledTimes(2)

    vi.advanceTimersByTime(60_000)
    await loadContributions()
    expect(fetch).toHaveBeenCalledTimes(3)
  })
})
