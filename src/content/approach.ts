import { GraduationCap, Layers, ShieldCheck, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { hasDuplicates, message, slug } from '#/utils/fields'

const icon = z.custom<LucideIcon>(
  (value) => typeof value === 'object' && value !== null,
)

export const approachSchema = z
  .array(
    z.strictObject({
      id: slug,
      icon,
      title: message,
      description: message,
    }),
  )
  .min(1)
  .refine((principles) => !hasDuplicates(principles.map(({ id }) => id)), {
    message: 'Principle ids must be unique',
  })

export type Principle = z.infer<typeof approachSchema>[number]

export const approach = approachSchema.parse([
  {
    id: 'users',
    icon: Users,
    title: m.home_approach_users_title,
    description: m.home_approach_users_description,
  },
  {
    id: 'overview',
    icon: Layers,
    title: m.home_approach_overview_title,
    description: m.home_approach_overview_description,
  },
  {
    id: 'quality',
    icon: ShieldCheck,
    title: m.home_approach_quality_title,
    description: m.home_approach_quality_description,
  },
  {
    id: 'learning',
    icon: GraduationCap,
    title: m.home_approach_learning_title,
    description: m.home_approach_learning_description,
  },
])
