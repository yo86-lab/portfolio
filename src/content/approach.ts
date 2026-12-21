import { z } from 'zod'

import { m } from '#/paraglide/messages'
import { message } from '#/utils/fields'

export const approachSchema = z
  .array(z.strictObject({ title: message, description: message }))
  .min(1)

export type Approach = z.infer<typeof approachSchema>

export const approach = approachSchema.parse([
  {
    title: m.home_approach_users_title,
    description: m.home_approach_users_description,
  },
  {
    title: m.home_approach_overview_title,
    description: m.home_approach_overview_description,
  },
  {
    title: m.home_approach_quality_title,
    description: m.home_approach_quality_description,
  },
  {
    title: m.home_approach_learning_title,
    description: m.home_approach_learning_description,
  },
])
