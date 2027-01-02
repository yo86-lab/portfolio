import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { message } from '#/utils/fields'

export const languageLevels = [
  'native',
  'C2',
  'C1',
  'B2',
  'B1',
  'A2',
  'A1',
] as const

export const profileSchema = z.strictObject({
  headline: message,
  today: message,
  location: message,
  languages: z
    .array(z.strictObject({ name: message, level: z.enum(languageLevels) }))
    .min(1)
    .refine(
      (languages) =>
        new Set(languages.map(({ name }) => name)).size === languages.length,
      { message: 'Each language is listed once' },
    ),
})

export type Profile = z.infer<typeof profileSchema>

export type SpokenLanguage = Profile['languages'][number]

export const profile = profileSchema.parse({
  headline: m.profile_headline,
  today: m.about_facts_today,
  location: m.about_facts_location,
  languages: [
    { name: m.profile_language_french, level: 'native' },
    { name: m.profile_language_english, level: 'B2' },
    { name: m.profile_language_spanish, level: 'B2' },
  ],
})
