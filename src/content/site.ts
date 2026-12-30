import { z } from 'zod'

import resume from '#/assets/resume/CV_Auroy_Yoann_2025.pdf'
import { httpsUrl, text } from '#/utils/fields'

export const siteSchema = z.object({
  owner: text,
  github: httpsUrl,
  linkedin: httpsUrl,
  email: z.email(),
  resume: text.optional(),
  resumeSizeKb: z.number().int().positive().optional(),
})

export type Site = z.infer<typeof siteSchema>

export const site = siteSchema.parse({
  owner: 'Yoann Auroy',
  github: 'https://github.com/Yoann-86',
  linkedin: 'https://www.linkedin.com/in/yoann-auroy',
  email: 'yoann.ar.pro@gmail.com',
  resume,
  resumeSizeKb: 169,
})
