import { describe, expect, it } from 'vitest'

import { experience, experienceSchema } from './experience'

const entry = {
  start: 2024,
  end: 2025,
  title: { en: 'Title', fr: 'Titre', es: 'Título' },
  organization: { en: 'School', fr: 'École', es: 'Escuela' },
  description: { en: 'Text', fr: 'Texte', es: 'Texto' },
}

describe('experience', () => {
  it('passes its schema', () => {
    expect(experienceSchema.safeParse(experience).success).toBe(true)
  })
})

describe('experienceSchema', () => {
  it('accepts an entry with a start and an end year', () => {
    expect(experienceSchema.safeParse([entry]).success).toBe(true)
  })

  it('accepts an ongoing entry', () => {
    expect(
      experienceSchema.safeParse([{ ...entry, end: 'present' }]).success,
    ).toBe(true)
  })

  it('accepts a single-year entry without an organization', () => {
    const { organization: _organization, end: _end, ...single } = entry

    expect(experienceSchema.safeParse([single]).success).toBe(true)
  })

  it('rejects an entry that ends before it starts', () => {
    expect(experienceSchema.safeParse([{ ...entry, end: 2023 }]).success).toBe(
      false,
    )
  })

  it('rejects entries not sorted from the most recent', () => {
    expect(
      experienceSchema.safeParse([entry, { ...entry, start: 2025 }]).success,
    ).toBe(false)
  })

  it('rejects an empty list', () => {
    expect(experienceSchema.safeParse([]).success).toBe(false)
  })

  it('rejects a title missing a locale', () => {
    expect(
      experienceSchema.safeParse([{ ...entry, title: { en: 'Title' } }])
        .success,
    ).toBe(false)
  })
})
