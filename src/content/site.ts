import { z } from '#/utils/zod'

import { httpsUrl, text } from '#/utils/fields'

export const resumePath = '/resume.pdf'

export const siteSchema = z.object({
  owner: text,
  github: httpsUrl,
  linkedin: httpsUrl,
  email: z.email(),
  resume: text.optional(),
  resumeFileName: text.optional(),
  resumeSizeKb: z.number().int().positive().optional(),
})

export type Site = z.infer<typeof siteSchema>

export const site = siteSchema.parse({
  owner: 'Yoann Auroy',
  github: 'https://github.com/Yoann-86',
  linkedin: 'https://www.linkedin.com/in/yoann-auroy',
  email: 'yoann.ar.pro@gmail.com',
  resume: resumePath,
  resumeFileName: 'CV_Auroy_Yoann_2025.pdf',
  resumeSizeKb: 173,
})
