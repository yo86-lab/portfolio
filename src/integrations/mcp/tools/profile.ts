import { z } from '#/utils/zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { interests } from '#/content/interests'
import { path, pathSchema } from '#/content/path'
import { languageLevels, profile } from '#/content/profile'
import { site } from '#/content/site'
import {
  activityMonths,
  activityWeeks,
  countByMonth,
  recentActivityMonths,
  recentActivityWeeks,
} from '#/integrations/github/contributions'
import { loadContributions } from '#/integrations/github/load-contributions.server'
import {
  jsonResult,
  readOnly,
  registerTool,
} from '#/integrations/mcp/register-tool'
import { m } from '#/paraglide/messages'
import { english, text } from '#/utils/fields'
import { serverUrl } from '#/utils/site-url.server'

const introduction = [
  m.about_intro_career,
  m.about_intro_reflex,
  m.about_intro_overview,
]

const profileOutput = z.strictObject({
  name: text,
  headline: text,
  today: text.describe('Current position'),
  location: text,
  languages: z.array(
    z.strictObject({ name: text, level: z.enum(languageLevels) }),
  ),
  intro: text.describe('Introduction written by Yoann, in the first person'),
  goal: z.strictObject({
    title: text,
    reason: text,
    horizonYears: pathSchema.shape.goal.shape.horizonYears,
  }),
  offScreen: z
    .array(z.strictObject({ title: text, description: text }))
    .describe('Interests outside work'),
  url: z.url(),
})

const count = z.number().int().nonnegative()

const gitHubActivityOutput = z
  .discriminatedUnion('available', [
    z.strictObject({
      url: z.url(),
      available: z.literal(true),
      total: count.describe(
        `Contributions over the last ${activityWeeks} weeks (about ${activityMonths} months), current week included`,
      ),
      recentTotal: count.describe(
        `Contributions over the last ${recentActivityWeeks} of these weeks (about ${recentActivityMonths} months), already counted in total`,
      ),
      daysSinceLast: count
        .nullable()
        .describe(
          'Days since the last contribution, 0 for today; null without any contribution in the period',
        ),
      byMonth: z
        .array(
          z.strictObject({
            month: z
              .string()
              .regex(/^\d{4}-\d{2}$/)
              .describe('YYYY-MM'),
            count,
          }),
        )
        .describe(
          `Contributions of the same ${activityWeeks} weeks by calendar month, oldest first; they add up to total. The period rarely starts or ends with a month: the first and last months count only their days within it, so do not read them as a drop in activity`,
        ),
    }),
    z.strictObject({ url: z.url(), available: z.literal(false) }),
  ])
  .describe(
    'GitHub activity as numbers only, private contributions included; available is false when GitHub cannot be read',
  )

const profileToolOutput = profileOutput.extend({ github: gitHubActivityOutput })

export function getProfile(): z.infer<typeof profileOutput> {
  return {
    name: site.owner,
    headline: english(profile.headline),
    today: english(profile.today),
    location: english(profile.location),
    languages: profile.languages.map(({ name, level }) => ({
      name: english(name),
      level,
    })),
    intro: introduction.map(english).join('\n\n'),
    goal: {
      title: english(path.goal.title),
      reason: english(path.goal.reason),
      horizonYears: path.goal.horizonYears,
    },
    offScreen: interests.map(({ title, description }) => ({
      title: english(title),
      description: english(description),
    })),
    url: serverUrl('/about'),
  }
}

export async function getGitHubActivity(): Promise<
  z.infer<typeof gitHubActivityOutput>
> {
  const contributions = await loadContributions()
  if (!contributions) return { url: site.github, available: false }

  const { weeks, total, recentTotal, daysSinceLast } = contributions
  return {
    url: site.github,
    available: true,
    total,
    recentTotal,
    daysSinceLast,
    byMonth: countByMonth(weeks),
  }
}

export function registerProfileTool(server: McpServer) {
  registerTool(server, {
    name: 'get_profile',
    title: 'Profile',
    description:
      'Returns who Yoann Auroy is: full-stack developer in a work-study program, where he is based, the languages he speaks, his current position, his goal, his interests outside work and his GitHub activity over the last six months (number of contributions, private ones included). Call it first to introduce him; then use get_background and list_projects for details. Answers are in English: translate them if the user writes in another language.',
    annotations: { ...readOnly, openWorldHint: true },
    inputSchema: z.strictObject({}),
    outputSchema: profileToolOutput,
    handler: async () =>
      jsonResult({ ...getProfile(), github: await getGitHubActivity() }),
  })
}
