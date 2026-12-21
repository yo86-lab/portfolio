import { z } from 'zod'

import { text } from '#/utils/fields'
import { localized } from '#/utils/localized'

export const methodSchema = z
  .array(
    z.strictObject({
      actor: localized(text),
      title: localized(text),
      description: localized(text),
      tools: localized(z.array(text).min(1)),
    }),
  )
  .min(1)

export type Method = z.infer<typeof methodSchema>

const me = { en: 'me', fr: 'moi', es: 'yo' }

export const method = methodSchema.parse([
  {
    actor: me,
    title: { en: 'I frame', fr: 'Je cadre', es: 'Encuadro' },
    description: {
      en: 'The need, the acceptance criteria and the project rules, written for humans and agents alike.',
      fr: 'Le besoin, les critères d’acceptation et les règles du projet, écrites pour les humains comme pour les agents.',
      es: 'La necesidad, los criterios de aceptación y las reglas del proyecto, escritas tanto para humanos como para agentes.',
    },
    tools: {
      en: ['CLAUDE.md', 'AGENTS.md'],
      fr: ['CLAUDE.md', 'AGENTS.md'],
      es: ['CLAUDE.md', 'AGENTS.md'],
    },
  },
  {
    actor: { en: 'the agent', fr: 'l’agent', es: 'el agente' },
    title: {
      en: 'The agent proposes',
      fr: 'L’agent propose',
      es: 'El agente propone',
    },
    description: {
      en: 'It writes the code and tests within that frame. I stay in the loop and correct course early.',
      fr: 'Il écrit le code et les tests dans ce cadre. Je reste dans la boucle, je corrige le cap tôt.',
      es: 'Escribe el código y los tests dentro de ese marco. Me mantengo en el bucle y corrijo el rumbo pronto.',
    },
    tools: {
      en: ['Claude Code', 'Cursor'],
      fr: ['Claude Code', 'Cursor'],
      es: ['Claude Code', 'Cursor'],
    },
  },
  {
    actor: {
      en: 'the guardrails',
      fr: 'les garde-fous',
      es: 'las salvaguardas',
    },
    title: {
      en: 'Machines check',
      fr: 'Les machines vérifient',
      es: 'Las máquinas verifican',
    },
    description: {
      en: 'Anything that fails linting, type checks or tests can’t be committed, by me or by the agent.',
      fr: 'Ce qui ne passe pas le lint, les types ou les tests ne peut pas être commité, par moi comme par l’agent.',
      es: 'Lo que no pasa el lint, los tipos o los tests no se puede commitear, ni por mí ni por el agente.',
    },
    tools: {
      en: ['ESLint', 'tsc', 'Unit and integration tests', 'pre-commit'],
      fr: ['ESLint', 'tsc', 'Tests unitaires et d’intégration', 'pre-commit'],
      es: ['ESLint', 'tsc', 'Tests unitarios y de integración', 'pre-commit'],
    },
  },
  {
    actor: me,
    title: {
      en: 'I review and decide',
      fr: 'Je relis et je tranche',
      es: 'Reviso y decido',
    },
    description: {
      en: 'I test the real user flow, read every line, and a small PR goes to review. I answer for it.',
      fr: 'Je teste le parcours réel, je relis chaque ligne, et une petite PR part en revue. J’en réponds.',
      es: 'Pruebo el recorrido real, releo cada línea y una PR pequeña pasa a revisión. Respondo por ello.',
    },
    tools: {
      en: ['E2E tests', 'review', 'PR'],
      fr: ['Tests e2e', 'revue', 'PR'],
      es: ['Tests e2e', 'revisión', 'PR'],
    },
  },
])
