import { z } from 'zod'

import secretoprivadoImage from '#/assets/projects/secretoprivado-wines.webp'
import tiltedDirectorImage from '#/assets/projects/tilted-director-dashboard.webp'
import unbustedImage from '#/assets/projects/unbusted-placeholder.svg'

import { hasDuplicates, httpsUrl, slug, text, yearMonth } from '#/utils/fields'
import { localized } from '#/utils/localized'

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
  {
    slug: 'secretoprivado',
    title: 'Secretoprivado',
    summary: {
      en: 'An online catalogue for a wine merchant, kept up to date by the merchant directly from a Google Sheets spreadsheet.',
      fr: 'Un catalogue en ligne pour un marchand de vin, qu’il met à jour lui-même depuis une feuille Google Sheets.',
      es: 'Un catálogo en línea para un comerciante de vinos, que él mismo actualiza desde una hoja de Google Sheets.',
    },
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
      alt: {
        en: 'Home page of the La Cave Secretoprivado catalogue: an elegant title on a cream background, tabs for wines, spirits, services and the customer’s selection, a catalogue filter and Spanish wines listed by region.',
        fr: 'Page d’accueil du catalogue La Cave Secretoprivado : titre élégant sur fond crème, onglets Vins, Spiritueux, Moi et mes services et Ma sélection, filtre du catalogue et vins d’Espagne classés par région.',
        es: 'Página de inicio del catálogo La Cave Secretoprivado: título elegante sobre fondo crema, pestañas de vinos, licores, servicios y selección, un filtro del catálogo y los vinos de España ordenados por región.',
      },
    },
    featured: 'secondary',
  },
  {
    slug: 'the-tilted-director',
    title: 'The Tilted Director',
    summary: {
      en: 'A poker tournament manager for games with friends, no sign-up or setup needed: everything runs in the browser, with no server or database.',
      fr: 'Un gestionnaire de tournoi de poker pour des parties entre amis, sans inscription ni configuration : tout tourne dans le navigateur, sans serveur ni base de données.',
      es: 'Un gestor de torneos de póker para partidas entre amigos, sin registro ni configuración: todo funciona en el navegador, sin servidor ni base de datos.',
    },
    stack: ['React', 'Zustand'],
    status: 'completed',
    start: '2026-04',
    end: '2026-04',
    links: {
      website: 'https://tilted-director.yolab.fr/',
    },
    image: {
      src: tiltedDirectorImage,
      alt: {
        en: 'The Tilted Director dashboard during a tournament: a 19:42 timer at level 3 (blinds 100/200), 5 of 6 players left, a $140 prize pool and a bottom navigation bar, on a poker-table green background.',
        fr: 'Tableau de bord de The Tilted Director pendant un tournoi : minuteur à 19:42 au niveau 3 (blindes 100/200), 5 joueurs sur 6, prize pool de 140 $ et barre de navigation en bas, sur un fond vert de table de poker.',
        es: 'Panel de The Tilted Director durante un torneo: temporizador en 19:42 en el nivel 3 (ciegas 100/200), 5 de 6 jugadores, un bote de 140 $ y una barra de navegación inferior, sobre un fondo verde de mesa de póker.',
      },
    },
    featured: 'secondary',
  },
])
