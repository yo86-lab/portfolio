import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { message, text } from '#/utils/fields'
import type { Message } from '#/utils/fields'

export const skillLevels = ['daily', 'comfortable', 'learning'] as const

export type SkillLevel = (typeof skillLevels)[number]

export const skillLevelTexts: Record<
  SkillLevel,
  { title: Message; description: Message }
> = {
  daily: {
    title: m.about_skills_level_daily_title,
    description: m.about_skills_level_daily_description,
  },
  comfortable: {
    title: m.about_skills_level_comfortable_title,
    description: m.about_skills_level_comfortable_description,
  },
  learning: {
    title: m.about_skills_level_learning_title,
    description: m.about_skills_level_learning_description,
  },
}

export const skillSchema = z.strictObject({
  name: z.union([text, message]),
  level: z.enum(skillLevels),
})

export type Skill = z.infer<typeof skillSchema>

export const skillsSchema = z
  .array(skillSchema)
  .refine(
    (skills) => new Set(skills.map(({ name }) => name)).size === skills.length,
    { message: 'Each skill is listed once' },
  )
  .refine(
    (skills) =>
      skillLevels.every((level) =>
        skills.some((skill) => skill.level === level),
      ),
    { message: 'Each level needs at least one skill' },
  )

export function skillsAt(skills: readonly Skill[], level: SkillLevel) {
  return skills.filter((skill) => skill.level === level)
}

export const skills = skillsSchema.parse([
  { name: 'Ruby on Rails', level: 'daily' },
  { name: 'React', level: 'daily' },
  { name: 'TypeScript', level: 'daily' },
  { name: 'Sidekiq', level: 'daily' },
  { name: 'Claude Code', level: 'daily' },
  { name: 'PostgreSQL', level: 'daily' },
  { name: 'SQL', level: 'comfortable' },
  { name: 'Node.js', level: 'comfortable' },
  { name: 'TanStack', level: 'comfortable' },
  { name: 'Vitest', level: 'comfortable' },
  { name: 'Playwright', level: 'comfortable' },
  { name: 'Sentry', level: 'comfortable' },
  { name: 'WebSocket', level: 'comfortable' },
  { name: 'Go', level: 'learning' },
  { name: m.about_skills_mcp, level: 'learning' },
])
