import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { message, year } from '#/utils/fields'

export const experienceEntrySchema = z
  .strictObject({
    start: year,
    end: z.union([year, z.literal('present')]).optional(),
    title: message,
    organization: message.optional(),
    description: message,
  })
  .refine(
    (entry) => typeof entry.end !== 'number' || entry.end >= entry.start,
    { message: 'An entry cannot end before it starts', path: ['end'] },
  )

export type ExperienceEntry = z.infer<typeof experienceEntrySchema>

export const experienceSchema = z
  .array(experienceEntrySchema)
  .min(1)
  .refine(
    (entries) =>
      entries.every(
        (entry, index) =>
          index === 0 || entries[index - 1].start >= entry.start,
      ),
    { message: 'Entries go from the most recent to the oldest' },
  )

export const experience = experienceSchema.parse([
  {
    start: 2025,
    end: 'present',
    title: m.experience_master_title,
    organization: m.experience_master_organization,
    description: m.experience_master_description,
  },
  {
    start: 2024,
    end: 2025,
    title: m.experience_certification_title,
    organization: m.experience_certification_organization,
    description: m.experience_certification_description,
  },
  {
    start: 2024,
    title: m.experience_career_change_title,
    description: m.experience_career_change_description,
  },
])
