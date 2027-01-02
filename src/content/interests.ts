import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { hasDuplicates, message } from '#/utils/fields'

export const interestIds = ['game', 'sport', 'poker'] as const

export type InterestId = (typeof interestIds)[number]

export const interestsSchema = z
  .array(
    z.strictObject({
      id: z.enum(interestIds),
      title: message,
      description: message,
    }),
  )
  .min(1)
  .refine((interests) => !hasDuplicates(interests.map(({ id }) => id)), {
    message: 'Interest ids must be unique',
  })

export type Interest = z.infer<typeof interestsSchema>[number]

export const interests = interestsSchema.parse([
  {
    id: 'game',
    title: m.about_offscreen_game_title,
    description: m.about_offscreen_game_description,
  },
  {
    id: 'sport',
    title: m.about_offscreen_sport_title,
    description: m.about_offscreen_sport_description,
  },
  {
    id: 'poker',
    title: m.about_offscreen_poker_title,
    description: m.about_offscreen_poker_description,
  },
])
