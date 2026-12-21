import { z } from 'zod'

import { text, year } from '#/utils/fields'
import { localized } from '#/utils/localized'

export const experienceEntrySchema = z
  .strictObject({
    start: year,
    end: z.union([year, z.literal('present')]).optional(),
    title: localized(text),
    organization: localized(text).optional(),
    description: localized(text),
  })
  .refine(
    (entry) => typeof entry.end !== 'number' || entry.end >= entry.start,
    { message: 'An entry cannot end before it starts', path: ['end'] },
  )

export type ExperienceEntry = z.infer<typeof experienceEntrySchema>

export const experienceSchema = z
  .array(experienceEntrySchema)
  .min(1)
  .refine(
    (entries) =>
      entries.every(
        (entry, index) =>
          index === 0 || entries[index - 1].start >= entry.start,
      ),
    { message: 'Entries go from the most recent to the oldest' },
  )

export const experience = experienceSchema.parse([
  {
    start: 2025,
    end: 'present',
    title: {
      en: 'Master’s degree, Expert Full-Stack Developer',
      fr: 'Mastère Expert développeur full-stack',
      es: 'Máster Experto desarrollador full-stack',
    },
    organization: {
      en: 'Ynov, work-study at Matera',
      fr: 'Ynov, en alternance chez Matera',
      es: 'Ynov, en alternancia en Matera',
    },
    description: {
      en: 'Software architecture, best practices and project management, between team projects at school and features shipped to production at Matera.',
      fr: 'Architecture logicielle, bonnes pratiques et gestion de projet, entre projets d’équipe à l’école et fonctionnalités en production chez Matera.',
      es: 'Arquitectura de software, buenas prácticas y gestión de proyectos, entre proyectos en equipo en la escuela y funcionalidades en producción en Matera.',
    },
  },
  {
    start: 2024,
    end: 2025,
    title: {
      en: 'Application Designer and Developer certification',
      fr: 'Titre Concepteur développeur d’applications',
      es: 'Título de Diseñador desarrollador de aplicaciones',
    },
    organization: {
      en: 'O’clock, then internship at Matera',
      fr: 'O’clock, puis stage chez Matera',
      es: 'O’clock, y después prácticas en Matera',
    },
    description: {
      en: 'Vanilla JavaScript, then React, Express and SQL, before putting my front-end skills into practice during an internship.',
      fr: 'JavaScript vanilla, puis React, Express et SQL, avant de mettre mes compétences front-end en pratique en stage.',
      es: 'JavaScript vanilla, luego React, Express y SQL, antes de poner en práctica mis competencias front-end en las prácticas.',
    },
  },
  {
    start: 2024,
    title: {
      en: 'Career change into development',
      fr: 'Reconversion vers le développement',
      es: 'Reconversión hacia el desarrollo',
    },
    description: {
      en: 'After ten years in a job I wasn’t passionate about, I chose to change and find joy in my work.',
      fr: 'Après dix ans dans un métier qui ne me passionnait pas, j’ai choisi d’en changer pour prendre plaisir à travailler.',
      es: 'Tras diez años en un oficio que no me apasionaba, decidí cambiar para disfrutar de mi trabajo.',
    },
  },
])
