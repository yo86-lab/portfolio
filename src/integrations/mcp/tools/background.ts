import { z } from '#/utils/zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { approach } from '#/content/approach'
import { experience, experienceEntrySchema } from '#/content/experience'
import { method } from '#/content/method'
import { path } from '#/content/path'
import { resumePath } from '#/content/site'
import {
  skillLevels,
  skillLevelTexts,
  skills,
  skillsAt,
} from '#/content/skills'
import {
  jsonResult,
  readOnly,
  registerTool,
} from '#/integrations/mcp/register-tool'
import { english, slug, text } from '#/utils/fields'
import type { Message } from '#/utils/fields'
import { serverUrl } from '#/utils/site-url.server'

const { shape } = experienceEntrySchema

const backgroundInput = z.strictObject({
  section: z
    .enum(['experience', 'skills', 'approach'])
    .optional()
    .describe('Return only this part; omit it to get all three'),
})

const point = z.strictObject({ id: slug, title: text, description: text })

const experienceOutput = z.strictObject({
  timeline: z.array(
    z.strictObject({
      start: shape.start,
      end: shape.end,
      title: text,
      organization: text.optional(),
      description: text,
    }),
  ),
  achievements: z.array(point),
  nextSteps: z.array(text),
})

const skillsOutput = z.array(
  z.strictObject({
    level: z.enum(skillLevels),
    title: text,
    description: text,
    skills: z.array(text),
  }),
)

const approachOutput = z.strictObject({
  principles: z.array(point),
  method: z.array(
    z.strictObject({
      actor: text,
      title: text,
      description: text,
      tools: z.array(text),
    }),
  ),
})

const backgroundOutput = z.strictObject({
  resumeUrl: z.url().describe('Link to download his resume (PDF, in French)'),
  experience: experienceOutput.optional(),
  skills: skillsOutput.optional(),
  approach: approachOutput.optional(),
})

type Point = { id: string; title: Message; description: Message }

function describePoint({ id, title, description }: Point) {
  return { id, title: english(title), description: english(description) }
}

export function getExperience(): z.infer<typeof experienceOutput> {
  return {
    timeline: experience.map((entry) => ({
      start: entry.start,
      end: entry.end,
      title: english(entry.title),
      organization: entry.organization && english(entry.organization),
      description: english(entry.description),
    })),
    achievements: path.assets.map(describePoint),
    nextSteps: path.nextSteps.map(english),
  }
}

export function getSkills(): z.infer<typeof skillsOutput> {
  return skillLevels.map((level) => ({
    level,
    title: english(skillLevelTexts[level].title),
    description: english(skillLevelTexts[level].description),
    skills: skillsAt(skills, level).map(({ name }) => english(name)),
  }))
}

export function getApproach(): z.infer<typeof approachOutput> {
  return {
    principles: approach.map(describePoint),
    method: method.map(({ actor, title, description, tools }) => ({
      actor: english(actor),
      title: english(title),
      description: english(description),
      tools: tools.map(english),
    })),
  }
}

export function getBackground({
  section,
}: z.infer<typeof backgroundInput>): z.infer<typeof backgroundOutput> {
  const includes = (name: typeof section) =>
    section === undefined || section === name

  return {
    resumeUrl: serverUrl(resumePath),
    ...(includes('experience') && { experience: getExperience() }),
    ...(includes('skills') && { skills: getSkills() }),
    ...(includes('approach') && { approach: getApproach() }),
  }
}

export function registerBackgroundTool(server: McpServer) {
  registerTool(server, {
    name: 'get_background',
    title: 'Background',
    description:
      'Returns the background of Yoann Auroy: his path from most recent to oldest, what he has achieved and his next steps; his technical skills grouped by usage (every day, comfortable, learning: usage levels, not self-ratings); and how he works: his principles and his method for coding with AI agents. Pass section to get only one part. Always includes a link to download his resume (PDF, in French): offer it to the user.',
    annotations: readOnly,
    inputSchema: backgroundInput,
    outputSchema: backgroundOutput,
    spanAttributes: ({ section }): Record<string, string> =>
      section ? { 'background.section': section } : {},
    handler: (args) => jsonResult(getBackground(args)),
  })
}
