import { z } from 'zod'

import { paragraphs, text } from '#/utils/fields'
import { localized } from '#/utils/localized'

export const profileSchema = z.strictObject({
  status: localized(text),
  headline: localized(text),
  intro: localized(paragraphs),
})

export type Profile = z.infer<typeof profileSchema>

export const profile = profileSchema.parse({
  status: {
    en: 'Trainee at Matera',
    fr: 'Alternant chez Matera',
    es: 'Estudiante en alternancia en Matera',
  },
  headline: {
    en: 'Full-stack developer, product-minded.',
    fr: 'Développeur full-stack, orienté produit.',
    es: 'Desarrollador full-stack, orientado a producto.',
  },
  intro: {
    en: [
      'I build complex products, as close as possible to the business of the people who use them. Before code, I was an electrician, then an account manager for nearly 10 years. It left me with a real knack for learning fast and talking with very different people.',
    ],
    fr: [
      'Je construis des produits complexes, au plus près du métier de ceux qui les utilisent. Avant le code, j’ai été électricien, puis account manager pendant près de 10 ans. J’en garde une vraie facilité à apprendre vite et à échanger avec des interlocuteurs très différents.',
    ],
    es: [
      'Construyo productos complejos, lo más cerca posible del oficio de quienes los usan. Antes del código, fui electricista y luego account manager durante casi 10 años. De ahí me queda una verdadera facilidad para aprender rápido y dialogar con interlocutores muy distintos.',
    ],
  },
})
