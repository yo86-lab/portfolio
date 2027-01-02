import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { hasDuplicates, message, slug } from '#/utils/fields'

export const pathSchema = z.strictObject({
  assets: z
    .array(
      z.strictObject({
        id: slug,
        title: message,
        description: message,
      }),
    )
    .min(1)
    .refine((assets) => !hasDuplicates(assets.map(({ id }) => id)), {
      message: 'Asset ids must be unique',
    }),
  goal: z.strictObject({
    horizonYears: z.number().int().min(1).max(10),
    title: message,
    reason: message,
  }),
  nextSteps: z.array(message).min(1),
})

export type Path = z.infer<typeof pathSchema>

export const path = pathSchema.parse({
  assets: [
    {
      id: 'production',
      title: m.about_path_production_title,
      description: m.about_path_production_description,
    },
    {
      id: 'products',
      title: m.about_path_products_title,
      description: m.about_path_products_description,
    },
    {
      id: 'ai',
      title: m.about_path_ai_title,
      description: m.about_path_ai_description,
    },
    {
      id: 'product-mind',
      title: m.about_path_product_mind_title,
      description: m.about_path_product_mind_description,
    },
  ],
  goal: {
    horizonYears: 1,
    title: m.about_path_goal_title,
    reason: m.about_path_goal_reason,
  },
  nextSteps: [
    m.about_path_step_master,
    m.about_path_step_architecture,
    m.about_path_step_design,
  ],
})
