import { z } from 'zod'

import { hasDuplicates, httpsUrl, slug, text, yearMonth } from './fields'
import { localized } from './localized'

export const projectSchema = z
  .strictObject({
    slug,
    title: text,
    summary: localized(text),
    stack: z.array(text).min(1),
    status: z.enum(['in-progress', 'completed']),
    start: yearMonth,
    end: yearMonth.optional(),
    links: z.strictObject({
      repository: httpsUrl.optional(),
      website: httpsUrl.optional(),
    }),
    image: z.strictObject({
      src: text,
      alt: localized(text),
    }),
    featured: z.enum(['main', 'secondary']).optional(),
  })
  .refine(
    (project) => project.end === undefined || project.end >= project.start,
    {
      message: 'A project cannot end before it starts',
      path: ['end'],
    },
  )
  .refine(
    (project) =>
      (project.status === 'completed') === (project.end !== undefined),
    {
      message: 'Only a completed project has an end date',
      path: ['end'],
    },
  )

export type Project = z.infer<typeof projectSchema>

function countFeatured(projects: Project[], featured: Project['featured']) {
  return projects.filter((project) => project.featured === featured).length
}

export const projectsSchema = z
  .array(projectSchema)
  .min(1)
  .refine(
    (projects) => !hasDuplicates(projects.map((project) => project.slug)),
    {
      message: 'Each project needs a unique slug',
    },
  )
  .refine((projects) => countFeatured(projects, 'main') === 1, {
    message: 'Exactly one project is the main featured project',
  })
  .refine((projects) => countFeatured(projects, 'secondary') <= 2, {
    message: 'At most two projects are secondary featured projects',
  })
