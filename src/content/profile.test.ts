import { describe, expect, it } from 'vitest'

import { profile, profileSchema } from './profile'

describe('profile', () => {
  it('passes its schema', () => {
    expect(profileSchema.safeParse(profile).success).toBe(true)
  })
})

describe('profileSchema', () => {
  const valid = {
    status: { en: 'Status', fr: 'Statut', es: 'Estado' },
    headline: { en: 'Headline', fr: 'Titre', es: 'Título' },
    intro: { en: ['Intro'], fr: ['Intro'], es: ['Intro'] },
  }

  it('accepts every field in every locale', () => {
    expect(profileSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a field missing a locale', () => {
    expect(
      profileSchema.safeParse({
        ...valid,
        headline: { en: 'Headline', fr: 'Titre' },
      }).success,
    ).toBe(false)
  })

  it('rejects an intro without paragraphs', () => {
    expect(
      profileSchema.safeParse({ ...valid, intro: { en: [], fr: [], es: [] } })
        .success,
    ).toBe(false)
  })
})
