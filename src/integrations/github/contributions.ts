import { z } from 'zod'

export const activityWeeks = 26
export const activityMonths = 6
export const recentActivityWeeks = 17
export const recentActivityMonths = 4

const endpoint = 'https://api.github.com/graphql'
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
  privatePercent: number
}

const byRepository = z.array(
  z.object({
    repository: z.object({ isPrivate: z.boolean() }),
    contributions: z.object({ totalCount: z.number() }),
  }),
)

const responseSchema = z.object({
  data: z.object({
    viewer: z.object({
      contributionsCollection: z.object({
        restrictedContributionsCount: z.number(),
        commitContributionsByRepository: byRepository,
        issueContributionsByRepository: byRepository,
        pullRequestContributionsByRepository: byRepository,
        pullRequestReviewContributionsByRepository: byRepository,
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

const repositoryFields = 'repository { isPrivate } contributions { totalCount }'

export const contributionsQuery = `query ($from: DateTime!, $to: DateTime!) {
  viewer {
    contributionsCollection(from: $from, to: $to) {
      restrictedContributionsCount
      commitContributionsByRepository(maxRepositories: 100) { ${repositoryFields} }
      issueContributionsByRepository(maxRepositories: 100) { ${repositoryFields} }
      pullRequestContributionsByRepository(maxRepositories: 100) { ${repositoryFields} }
      pullRequestReviewContributionsByRepository(maxRepositories: 100) { ${repositoryFields} }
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

export function parseContributions(
  response: ContributionsResponse,
  now: Date,
): Contributions {
  const collection = response.data.viewer.contributionsCollection
  const calendar = collection.contributionCalendar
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

  const privateCount = [
    collection.commitContributionsByRepository,
    collection.issueContributionsByRepository,
    collection.pullRequestContributionsByRepository,
    collection.pullRequestReviewContributionsByRepository,
  ]
    .flat()
    .filter((entry) => entry.repository.isPrivate)
    .reduce(
      (total, entry) => total + entry.contributions.totalCount,
      collection.restrictedContributionsCount,
    )

  const total = calendar.totalContributions

  return {
    weeks,
    total,
    recentTotal: sumCounts(weeks.slice(-recentActivityWeeks).flat()),
    daysSinceLast: lastActiveDay
      ? Math.round(
          (startOfUtcDay(now) - Date.parse(lastActiveDay.date)) / dayMs,
        )
      : null,
    privatePercent:
      total === 0 ? 0 : Math.min(100, Math.round((privateCount / total) * 100)),
  }
}

export async function fetchContributions(
  token: string,
  { fetch = globalThis.fetch, now = new Date() } = {},
) {
  const response = await fetch(endpoint, {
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
  now?: () => number
}

export function createContributionsLoader({
  load,
  report,
  ttlMs,
  now = Date.now,
}: ContributionsLoaderOptions) {
  let cached: { value: Contributions; expiresAt: number } | undefined

  return async (token: string | undefined) => {
    if (!token) return null
    if (cached && cached.expiresAt > now()) return cached.value

    try {
      const value = await load(token)
      cached = { value, expiresAt: now() + ttlMs }
      return value
    } catch (error) {
      report(error)
      return cached?.value ?? null
    }
  }
}
