import { z } from 'zod'

import unbustedImage from '#/assets/projects/unbusted-placeholder.svg'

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

export const projects = projectsSchema.parse([
  {
    slug: 'unbusted',
    title: 'Unbusted',
    summary: {
      en: 'An app to create and run your own poker club: members, tournaments and live tracking. The foundation of my master’s final project, with a social side coming next.',
      fr: 'Une app pour créer et animer son club de poker : membres, tournois et suivi en direct. Base de mon projet de fin de mastère, avec une dimension sociale à venir.',
      es: 'Una app para crear y dinamizar tu club de póker: miembros, torneos y seguimiento en directo. Base de mi proyecto de fin de máster, con una dimensión social en camino.',
    },
    stack: ['React', 'Go', 'PostgreSQL'],
    status: 'in-progress',
    start: '2026-11',
    links: {},
    image: {
      src: unbustedImage,
      alt: {
        en: 'Unbusted screenshot coming soon: the app name on a grey background with a spade.',
        fr: 'Capture d’Unbusted à venir : le nom de l’app sur fond gris, avec un pique.',
        es: 'Captura de Unbusted próximamente: el nombre de la app sobre fondo gris, con una pica.',
      },
    },
    featured: 'main',
  },
])
