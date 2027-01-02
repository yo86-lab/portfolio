import { z } from '#/utils/zod'

import secretoprivadoOpenGraphImage from '#/assets/open-graph/secretoprivado.png'
import tiltedDirectorOpenGraphImage from '#/assets/open-graph/the-tilted-director.png'
import unbustedOpenGraphImage from '#/assets/open-graph/unbusted.png'
import secretoprivadoServicesImage from '#/assets/projects/secretoprivado-me-and-services.webp'
import secretoprivadoSpainImage from '#/assets/projects/secretoprivado-spain.webp'
import secretoprivadoImage from '#/assets/projects/secretoprivado-wines.webp'
import tiltedDirectorImage from '#/assets/projects/tilted-director-dashboard.webp'
import tiltedDirectorSettingsImage from '#/assets/projects/tilted-director-director.webp'
import unbustedConsoleImage from '#/assets/projects/unbusted-console.webp'
import unbustedPlayersImage from '#/assets/projects/unbusted-players.webp'
import unbustedPublicScreenImage from '#/assets/projects/unbusted-public-screen.webp'
import unbustedSetupImage from '#/assets/projects/unbusted-setup.webp'
import unbustedTablesImage from '#/assets/projects/unbusted-tables.webp'

import { m } from '#/paraglide/messages'
import {
  hasDuplicates,
  httpsUrl,
  message,
  slug,
  text,
  yearMonth,
} from '#/utils/fields'

export const featureIcons = [
  'calendar',
  'chart',
  'clock',
  'filter',
  'layers',
  'list',
  'mail',
  'monitor',
  'radio',
  'sheet',
  'smartphone',
  'trophy',
  'users',
] as const

const screenshotSchema = z.strictObject({
  src: text,
  alt: message,
  caption: message,
})

export const projectSchema = z
  .strictObject({
    slug,
    title: text,
    kind: z.enum(['personal', 'client', 'school']),
    summary: message,
    role: message,
    stack: z.array(text).min(1),
    status: z.enum(['in-development', 'live']),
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
    openGraphImage: text,
    featured: z.enum(['main', 'secondary']).optional(),
    context: z.array(message).min(1).max(3),
    features: z
      .array(
        z.strictObject({
          icon: z.enum(featureIcons),
          title: message,
          description: message,
        }),
      )
      .min(2)
      .max(6),
    choices: z
      .array(z.strictObject({ name: text, reason: message }))
      .min(1)
      .max(6),
    screenshots: z.array(screenshotSchema).min(1).max(4).optional(),
    takeaway: message,
    next: z.array(message).min(1).max(4).optional(),
  })
  .refine(
    (project) => project.end === undefined || project.end >= project.start,
    {
      message: 'A project cannot end before it starts',
      path: ['end'],
    },
  )
  .refine(
    (project) => (project.status === 'live') === (project.end !== undefined),
    {
      message: 'Only a live project has an end date',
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
  .refine(
    (projects) =>
      projects.every(
        (project, index) =>
          index === 0 || projects[index - 1].start >= project.start,
      ),
    { message: 'Projects go from the most recent to the oldest' },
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
    kind: 'personal',
    summary: m.project_unbusted_summary,
    role: m.project_unbusted_role,
    stack: ['React', 'Go', 'PostgreSQL'],
    status: 'in-development',
    start: '2026-11',
    links: {},
    image: {
      src: unbustedConsoleImage,
      alt: m.project_unbusted_image_alt,
    },
    openGraphImage: unbustedOpenGraphImage,
    featured: 'main',
    context: [m.project_unbusted_context_1, m.project_unbusted_context_2],
    features: [
      {
        icon: 'radio',
        title: m.project_unbusted_feature_live_title,
        description: m.project_unbusted_feature_live_description,
      },
      {
        icon: 'trophy',
        title: m.project_unbusted_feature_prize_title,
        description: m.project_unbusted_feature_prize_description,
      },
      {
        icon: 'users',
        title: m.project_unbusted_feature_clubs_title,
        description: m.project_unbusted_feature_clubs_description,
      },
      {
        icon: 'monitor',
        title: m.project_unbusted_feature_screens_title,
        description: m.project_unbusted_feature_screens_description,
      },
    ],
    choices: [
      { name: 'Go · Huma', reason: m.project_unbusted_choice_go },
      {
        name: 'PostgreSQL · sqlc · pgx',
        reason: m.project_unbusted_choice_sql,
      },
      { name: 'OpenAPI', reason: m.project_unbusted_choice_openapi },
      { name: 'React · Vite', reason: m.project_unbusted_choice_react },
      { name: 'SSE', reason: m.project_unbusted_choice_sse },
    ],
    screenshots: [
      {
        src: unbustedPublicScreenImage,
        alt: m.project_unbusted_screenshot_public_alt,
        caption: m.project_unbusted_screenshot_public_caption,
      },
      {
        src: unbustedTablesImage,
        alt: m.project_unbusted_screenshot_tables_alt,
        caption: m.project_unbusted_screenshot_tables_caption,
      },
      {
        src: unbustedPlayersImage,
        alt: m.project_unbusted_screenshot_players_alt,
        caption: m.project_unbusted_screenshot_players_caption,
      },
      {
        src: unbustedSetupImage,
        alt: m.project_unbusted_screenshot_setup_alt,
        caption: m.project_unbusted_screenshot_setup_caption,
      },
    ],
    takeaway: m.project_unbusted_takeaway,
    next: [m.project_unbusted_next_social, m.project_unbusted_next_seasons],
  },
  {
    slug: 'secretoprivado',
    title: 'Secretoprivado',
    kind: 'client',
    summary: m.project_secretoprivado_summary,
    role: m.project_secretoprivado_role,
    stack: ['Astro', 'Google Sheets'],
    status: 'live',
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
    openGraphImage: secretoprivadoOpenGraphImage,
    featured: 'secondary',
    context: [m.project_secretoprivado_context_1],
    features: [
      {
        icon: 'sheet',
        title: m.project_secretoprivado_feature_sync_title,
        description: m.project_secretoprivado_feature_sync_description,
      },
      {
        icon: 'filter',
        title: m.project_secretoprivado_feature_filters_title,
        description: m.project_secretoprivado_feature_filters_description,
      },
      {
        icon: 'list',
        title: m.project_secretoprivado_feature_selection_title,
        description: m.project_secretoprivado_feature_selection_description,
      },
      {
        icon: 'mail',
        title: m.project_secretoprivado_feature_order_title,
        description: m.project_secretoprivado_feature_order_description,
      },
    ],
    choices: [
      { name: 'Astro · React', reason: m.project_secretoprivado_choice_astro },
      {
        name: 'Google Sheets API',
        reason: m.project_secretoprivado_choice_sheets,
      },
    ],
    screenshots: [
      {
        src: secretoprivadoSpainImage,
        alt: m.project_secretoprivado_screenshot_spain_alt,
        caption: m.project_secretoprivado_screenshot_spain_caption,
      },
      {
        src: secretoprivadoServicesImage,
        alt: m.project_secretoprivado_screenshot_services_alt,
        caption: m.project_secretoprivado_screenshot_services_caption,
      },
    ],
    takeaway: m.project_secretoprivado_takeaway,
  },
  {
    slug: 'the-tilted-director',
    title: 'The Tilted Director',
    kind: 'personal',
    summary: m.project_the_tilted_director_summary,
    role: m.project_the_tilted_director_role,
    stack: ['React', 'Zustand', 'Vite', 'WebSocket'],
    status: 'live',
    start: '2026-04',
    end: '2026-04',
    links: {
      website: 'https://tilted-director.yolab.fr/',
    },
    image: {
      src: tiltedDirectorImage,
      alt: m.project_the_tilted_director_image_alt,
    },
    openGraphImage: tiltedDirectorOpenGraphImage,
    featured: 'secondary',
    context: [m.project_the_tilted_director_context_1],
    features: [
      {
        icon: 'users',
        title: m.project_the_tilted_director_feature_players_title,
        description: m.project_the_tilted_director_feature_players_description,
      },
      {
        icon: 'trophy',
        title: m.project_the_tilted_director_feature_payouts_title,
        description: m.project_the_tilted_director_feature_payouts_description,
      },
      {
        icon: 'clock',
        title: m.project_the_tilted_director_feature_clock_title,
        description: m.project_the_tilted_director_feature_clock_description,
      },
      {
        icon: 'chart',
        title: m.project_the_tilted_director_feature_stats_title,
        description: m.project_the_tilted_director_feature_stats_description,
      },
      {
        icon: 'monitor',
        title: m.project_the_tilted_director_feature_board_title,
        description: m.project_the_tilted_director_feature_board_description,
      },
    ],
    choices: [
      {
        name: 'Monorepo',
        reason: m.project_the_tilted_director_choice_monorepo,
      },
      {
        name: 'React 19 · Zustand',
        reason: m.project_the_tilted_director_choice_react,
      },
      {
        name: 'Vite · ES5',
        reason: m.project_the_tilted_director_choice_board,
      },
      { name: 'ws', reason: m.project_the_tilted_director_choice_ws },
    ],
    screenshots: [
      {
        src: tiltedDirectorSettingsImage,
        alt: m.project_the_tilted_director_screenshot_settings_alt,
        caption: m.project_the_tilted_director_screenshot_settings_caption,
      },
    ],
    takeaway: m.project_the_tilted_director_takeaway,
    next: [m.project_the_tilted_director_next_unbusted],
  },
])

export function findProject(projectSlug: string) {
  return projects.find((project) => project.slug === projectSlug)
}

function projectIndex(projectSlug: string) {
  return projects.findIndex((project) => project.slug === projectSlug)
}

export function projectNumber(projectSlug: string) {
  return String(projectIndex(projectSlug) + 1).padStart(2, '0')
}

export function nextProject(projectSlug: string) {
  return projects[(projectIndex(projectSlug) + 1) % projects.length]
}

export function projectsByYear(list: Project[] = projects) {
  const groups: { year: string; projects: Project[] }[] = []

  for (const project of list) {
    const year = project.start.slice(0, 4)
    const group = groups.at(-1)

    if (group?.year === year) group.projects.push(project)
    else groups.push({ year, projects: [project] })
  }

  return groups
}
