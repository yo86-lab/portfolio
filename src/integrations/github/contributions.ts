import { z } from '#/utils/zod'

export const activityWeeks = 26
export const activityMonths = 6
export const recentActivityWeeks = 17
export const recentActivityMonths = 4

const githubApi = 'https://api.github.com/graphql'
const requestTimeoutMs = 5000
const dayMs = 24 * 60 * 60 * 1000

const levels = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const

export type ContributionLevel = (typeof levels)[keyof typeof levels]

export interface ContributionDay {
  date: string
  count: number
  level: ContributionLevel
}

export interface Contributions {
  weeks: ContributionDay[][]
  total: number
  recentTotal: number
  daysSinceLast: number | null
}

const responseSchema = z.object({
  data: z.object({
    viewer: z.object({
      contributionsCollection: z.object({
        contributionCalendar: z.object({
          totalContributions: z.number(),
          weeks: z.array(
            z.object({
              contributionDays: z.array(
                z.object({
                  date: z.string(),
                  contributionCount: z.number(),
                  contributionLevel: z.enum(
                    Object.keys(levels) as [keyof typeof levels],
                  ),
                }),
              ),
            }),
          ),
        }),
      }),
    }),
  }),
})

export type ContributionsResponse = z.infer<typeof responseSchema>

export const contributionsQuery = `query ($from: DateTime!, $to: DateTime!) {
  viewer {
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`

function startOfUtcDay(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

export function contributionsRange(now: Date) {
  const today = startOfUtcDay(now)
  const sunday = today - new Date(today).getUTCDay() * dayMs
  const from = sunday - (activityWeeks - 1) * 7 * dayMs

  return { from: new Date(from).toISOString(), to: now.toISOString() }
}

function sumCounts(days: ContributionDay[]) {
  return days.reduce((total, day) => total + day.count, 0)
}

export function countByMonth(weeks: ContributionDay[][]) {
  const counts = new Map<string, number>()

  for (const { date, count } of weeks.flat()) {
    const month = date.slice(0, 'YYYY-MM'.length)
    counts.set(month, (counts.get(month) ?? 0) + count)
  }

  return [...counts]
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month))
}

export function parseContributions(
  response: ContributionsResponse,
  now: Date,
): Contributions {
  const calendar =
    response.data.viewer.contributionsCollection.contributionCalendar
  const weeks = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: levels[day.contributionLevel],
    })),
  )

  const lastActiveDay = weeks
    .flat()
    .reverse()
    .find((day) => day.count > 0)

  return {
    weeks,
    total: calendar.totalContributions,
    recentTotal: sumCounts(weeks.slice(-recentActivityWeeks).flat()),
    daysSinceLast: lastActiveDay
      ? Math.max(
          0,
          Math.round(
            (startOfUtcDay(now) - Date.parse(lastActiveDay.date)) / dayMs,
          ),
        )
      : null,
  }
}

export async function fetchContributions(
  token: string,
  { fetch = globalThis.fetch, now = new Date() } = {},
) {
  const response = await fetch(githubApi, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      query: contributionsQuery,
      variables: contributionsRange(now),
    }),
    signal: AbortSignal.timeout(requestTimeoutMs),
  })

  if (!response.ok) {
    throw new Error(`GitHub GraphQL API responded with ${response.status}`)
  }

  const body: unknown = await response.json()
  const parsed = responseSchema.safeParse(body)

  if (!parsed.success) {
    throw new Error('Unexpected GitHub GraphQL API response', {
      cause: body,
    })
  }

  return parseContributions(parsed.data, now)
}

interface ContributionsLoaderOptions {
  load: (token: string) => Promise<Contributions>
  report: (error: unknown) => void
  ttlMs: number
  failureTtlMs: number
  now?: () => number
}

export function createContributionsLoader({
  load,
  report,
  ttlMs,
  failureTtlMs,
  now = () => Date.now(),
}: ContributionsLoaderOptions) {
  let latest: Contributions | null = null
  let refreshAt = -Infinity
  let pending: Promise<Contributions | null> | undefined

  async function refresh(token: string) {
    try {
      latest = await load(token)
      refreshAt = now() + ttlMs
    } catch (error) {
      report(error)
      refreshAt = now() + failureTtlMs
    } finally {
      pending = undefined
    }
    return latest
  }

  return async (token: string | undefined) => {
    if (!token) return null
    if (refreshAt > now()) return latest
    return (pending ??= refresh(token))
  }
}
