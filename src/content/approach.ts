import { z } from 'zod'

import { text } from '#/utils/fields'
import { localized } from '#/utils/localized'

export const approachSchema = z
  .array(
    z.strictObject({
      title: localized(text),
      description: localized(text),
    }),
  )
  .min(1)

export type Approach = z.infer<typeof approachSchema>

export const approach = approachSchema.parse([
  {
    title: {
      en: 'Users first',
      fr: 'L’utilisateur d’abord',
      es: 'El usuario primero',
    },
    description: {
      en: 'I start from the needs of the people who will use the feature: every screen should make their life easier, and the tech adapts.',
      fr: 'Je pars du besoin de ceux qui utiliseront la fonctionnalité : chaque écran doit leur simplifier la vie, la technique, elle, s’adapte.',
      es: 'Parto de la necesidad de quienes usarán la funcionalidad: cada pantalla debe simplificarles la vida; la técnica, en cambio, se adapta.',
    },
  },
  {
    title: {
      en: 'The big picture',
      fr: 'Une vision d’ensemble',
      es: 'Una visión de conjunto',
    },
    description: {
      en: 'Whatever the language, I go from architecture to interface: I own a feature end to end.',
      fr: 'Peu importe le langage, je pars de l’architecture jusqu’à l’interface : je porte une fonctionnalité de bout en bout.',
      es: 'Sea cual sea el lenguaje, voy de la arquitectura a la interfaz: llevo una funcionalidad de principio a fin.',
    },
  },
  {
    title: {
      en: 'Quality from day one',
      fr: 'La qualité dès le départ',
      es: 'Calidad desde el inicio',
    },
    description: {
      en: 'Tests, accessibility and error monitoring are part of the work, not an end-of-project phase.',
      fr: 'Tests, accessibilité et suivi des erreurs font partie du travail, pas d’une phase de fin de projet.',
      es: 'Los tests, la accesibilidad y el seguimiento de errores forman parte del trabajo, no de una fase final del proyecto.',
    },
  },
  {
    title: {
      en: 'Always learning',
      fr: 'Toujours apprendre',
      es: 'Aprender siempre',
    },
    description: {
      en: 'I keep learning, through practice and from people who know.',
      fr: 'Je me forme en continu, par la pratique et au contact de ceux qui savent.',
      es: 'Me formo de forma continua, con la práctica y junto a quienes saben.',
    },
  },
])
