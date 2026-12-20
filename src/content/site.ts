import { z } from 'zod'

const httpsUrl = z.url({ protocol: /^https$/ })

export const siteSchema = z.object({
  owner: z.string().min(1),
  github: httpsUrl,
  linkedin: httpsUrl,
  email: z.email(),
})

export type Site = z.infer<typeof siteSchema>

export const site = siteSchema.parse({
  owner: 'Yoann Auroy',
  github: 'https://github.com/Yoann-86',
  linkedin: 'https://www.linkedin.com/in/yoann-auroy',
  email: 'yoann.ar.pro@gmail.com',
})
