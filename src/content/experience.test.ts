import { describe, expect, it } from 'vitest'

import { experienceSchema } from './experience'

const entry = {
  start: 2024,
  end: 2025,
  title: { en: 'Title', fr: 'Titre', es: 'Título' },
  description: { en: 'Text', fr: 'Texte', es: 'Texto' },
}

describe('experienceSchema', () => {
  it('accepts entries from the most recent to the oldest', () => {
    expect(
      experienceSchema.safeParse([
        { ...entry, start: 2025, end: 'present' },
        entry,
      ]).success,
    ).toBe(true)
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
})
