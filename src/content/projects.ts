import { z } from 'zod'

import secretoprivadoImage from '#/assets/projects/secretoprivado-wines.webp'
import tiltedDirectorImage from '#/assets/projects/tilted-director-dashboard.webp'
import unbustedImage from '#/assets/projects/unbusted-placeholder.svg'

import { m } from '#/paraglide/messages'
import {
  hasDuplicates,
  httpsUrl,
  message,
  slug,
  text,
  yearMonth,
} from '#/utils/fields'

export const projectSchema = z
  .strictObject({
    slug,
    title: text,
    summary: message,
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
      alt: message,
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
    summary: m.project_unbusted_summary,
    stack: ['React', 'Go', 'PostgreSQL'],
    status: 'in-progress',
    start: '2026-11',
    links: {},
    image: {
      src: unbustedImage,
      alt: m.project_unbusted_image_alt,
    },
    featured: 'main',
  },
  {
    slug: 'secretoprivado',
    title: 'Secretoprivado',
    summary: m.project_secretoprivado_summary,
    stack: ['Astro', 'Google Sheets'],
    status: 'completed',
    start: '2026-07',
    end: '2026-07',
    links: {
      repository: 'https://github.com/secretoprivado/wines_catalog',
      website: 'https://secretoprivado.github.io/wines_catalog/',
    },
    image: {
      src: secretoprivadoImage,
      alt: m.project_secretoprivado_image_alt,
    },
    featured: 'secondary',
  },
  {
    slug: 'the-tilted-director',
    title: 'The Tilted Director',
    summary: m.project_the_tilted_director_summary,
    stack: ['React', 'Zustand'],
    status: 'completed',
    start: '2026-04',
    end: '2026-04',
    links: {
      website: 'https://tilted-director.yolab.fr/',
    },
    image: {
      src: tiltedDirectorImage,
      alt: m.project_the_tilted_director_image_alt,
    },
    featured: 'secondary',
  },
])

export function findProject(projectSlug: string) {
  return projects.find((project) => project.slug === projectSlug)
}
