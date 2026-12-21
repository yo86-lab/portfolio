import { describe, expect, it, vi } from 'vitest'

import {
  activityWeeks,
  contributionsRange,
  createContributionsLoader,
  fetchContributions,
  parseContributions,
} from './contributions'
import type { Contributions, ContributionsResponse } from './contributions'

const now = new Date('2026-12-21T15:00:00Z')

function repositories(isPrivate: boolean, totalCount: number) {
  return [{ repository: { isPrivate }, contributions: { totalCount } }]
}

type CalendarDay =
  ContributionsResponse['data']['viewer']['contributionsCollection']['contributionCalendar']['weeks'][number]['contributionDays'][number]

const activeDays: CalendarDay[] = [
  {
    date: '2026-12-19',
    contributionCount: 3,
    contributionLevel: 'SECOND_QUARTILE',
  },
  { date: '2026-12-20', contributionCount: 0, contributionLevel: 'NONE' },
]

function response({
  days = activeDays,
  total = 10,
  restricted = 4,
} = {}): ContributionsResponse {
  return {
    data: {
      viewer: {
        contributionsCollection: {
          restrictedContributionsCount: restricted,
          commitContributionsByRepository: [
            ...repositories(true, 2),
            ...repositories(false, 3),
          ],
          issueContributionsByRepository: [],
          pullRequestContributionsByRepository: repositories(true, 1),
          pullRequestReviewContributionsByRepository: [],
          contributionCalendar: {
            totalContributions: total,
            weeks: [
              {
                contributionDays: days,
              },
            ],
          },
        },
      },
    },
  }
}

describe('contributionsRange', () => {
  it('starts on the Sunday 25 weeks before the current week', () => {
    const { from, to } = contributionsRange(now)

    expect(from).toBe('2026-06-28T00:00:00.000Z')
    expect(new Date(from).getUTCDay()).toBe(0)
    expect((Date.parse('2026-12-20') - Date.parse(from)) / 86_400_000).toBe(
      (activityWeeks - 1) * 7,
    )
    expect(to).toBe(now.toISOString())
  })
})

describe('parseContributions', () => {
  it('summarizes the calendar', () => {
    expect(parseContributions(response(), now)).toEqual({
      weeks: [
        [
          { date: '2026-12-19', count: 3, level: 2 },
          { date: '2026-12-20', count: 0, level: 0 },
        ],
      ],
      total: 10,
      recentTotal: 3,
      daysSinceLast: 2,
      privatePercent: 70,
    })
  })

  it('has no last contribution and no private share without contributions', () => {
    const contributions = parseContributions(
      response({ days: [], total: 0, restricted: 0 }),
      now,
    )

    expect(contributions.daysSinceLast).toBeNull()
    expect(contributions.privatePercent).toBe(0)
  })

  it('caps the private share at 100 %', () => {
    expect(parseContributions(response({ total: 2 }), now).privatePercent).toBe(
      100,
    )
  })
})

describe('fetchContributions', () => {
  it('queries the GraphQL API with the token', async () => {
    const fetch = vi.fn(async () => Response.json(response()))

    const contributions = await fetchContributions('secret', { fetch, now })

    expect(contributions.total).toBe(10)
    expect(fetch).toHaveBeenCalledWith(
      'https://api.github.com/graphql',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ authorization: 'Bearer secret' }),
      }),
    )
  })

  it('uses the current date by default', async () => {
    const fetch = vi.fn(async () => Response.json(response()))

    await expect(fetchContributions('secret', { fetch })).resolves.toEqual(
      expect.objectContaining({ total: 10 }),
    )
  })

  it('throws when the API answers with an error status', async () => {
    const fetch = vi.fn(async () => new Response(null, { status: 401 }))

    await expect(fetchContributions('secret', { fetch, now })).rejects.toThrow(
      'GitHub GraphQL API responded with 401',
    )
  })

  it('throws when the API answers with an unexpected body', async () => {
    const fetch = vi.fn(async () =>
      Response.json({ errors: [{ message: 'Bad credentials' }] }),
    )

    await expect(fetchContributions('secret', { fetch, now })).rejects.toThrow(
      'Unexpected GitHub GraphQL API response',
    )
  })

  it('uses the global fetch by default', async () => {
    const fetch = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(Response.json(response()))

    await fetchContributions('secret')

    expect(fetch).toHaveBeenCalledOnce()
    fetch.mockRestore()
  })
})

describe('createContributionsLoader', () => {
  const contributions: Contributions = {
    weeks: [],
    total: 1,
    recentTotal: 1,
    daysSinceLast: 0,
    privatePercent: 0,
  }

  function setup(load: (token: string) => Promise<Contributions>) {
    let time = 0
    const report = vi.fn()
    const loader = createContributionsLoader({
      load,
      report,
      ttlMs: 100,
      now: () => time,
    })

    return {
      loader,
      report,
      advance: (ms: number) => {
        time += ms
      },
    }
  }

  it('returns null without a token', async () => {
    const load = vi.fn()
    const { loader } = setup(load)

    await expect(loader(undefined)).resolves.toBeNull()
    expect(load).not.toHaveBeenCalled()
  })

  it('caches the contributions until they expire', async () => {
    const load = vi.fn(async () => contributions)
    const { loader, advance } = setup(load)

    await loader('secret')
    advance(50)
    await expect(loader('secret')).resolves.toBe(contributions)
    expect(load).toHaveBeenCalledOnce()

    advance(100)
    await loader('secret')
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('reports a failure and returns null when nothing is cached', async () => {
    const error = new Error('down')
    const { loader, report } = setup(async () => Promise.reject(error))

    await expect(loader('secret')).resolves.toBeNull()
    expect(report).toHaveBeenCalledWith(error)
  })

  it('serves stale contributions when a refresh fails', async () => {
    const load = vi
      .fn<(token: string) => Promise<Contributions>>()
      .mockResolvedValueOnce(contributions)
      .mockRejectedValueOnce(new Error('down'))
    const { loader, advance } = setup(load)

    await loader('secret')
    advance(200)

    await expect(loader('secret')).resolves.toBe(contributions)
  })

  it('uses the current time by default', async () => {
    const loader = createContributionsLoader({
      load: async () => contributions,
      report: vi.fn(),
      ttlMs: 100,
    })

    await expect(loader('secret')).resolves.toBe(contributions)
  })
})
