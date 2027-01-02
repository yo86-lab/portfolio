import { z } from 'zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { interests } from '#/content/interests'
import { path, pathSchema } from '#/content/path'
import { languageLevels, profile } from '#/content/profile'
import { site } from '#/content/site'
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

export function registerProfileTool(server: McpServer) {
  registerTool(server, {
    name: 'get_profile',
    title: 'Profile',
    description:
      'Returns who Yoann Auroy is: full-stack developer in a work-study program, where he is based, the languages he speaks, his current position, his goal and his interests outside work. Call it first to introduce him; then use get_background and list_projects for details. Answers are in English: translate them if the user writes in another language.',
    annotations: readOnly,
    inputSchema: z.strictObject({}),
    outputSchema: profileOutput,
    handler: () => jsonResult(getProfile()),
  })
}
