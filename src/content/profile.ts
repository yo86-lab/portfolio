import { z } from 'zod'

import { m } from '#/paraglide/messages'
import { message } from '#/utils/fields'

export const profileSchema = z.strictObject({
  status: message,
  headline: message,
  intro: z.array(message).min(1),
})

export type Profile = z.infer<typeof profileSchema>

export const profile = profileSchema.parse({
  status: m.home_hero_status,
  headline: m.home_hero_headline,
  intro: [m.home_hero_intro],
})
