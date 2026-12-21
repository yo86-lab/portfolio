import { describe, expect, it } from 'vitest'

import { approach, approachSchema } from './approach'

const point = {
  title: { en: 'Title', fr: 'Titre', es: 'Título' },
  description: { en: 'Text', fr: 'Texte', es: 'Texto' },
}

describe('approach', () => {
  it('passes its schema', () => {
    expect(approachSchema.safeParse(approach).success).toBe(true)
  })
})

describe('approachSchema', () => {
  it('accepts points with every locale', () => {
    expect(approachSchema.safeParse([point]).success).toBe(true)
  })

  it('rejects an empty list', () => {
    expect(approachSchema.safeParse([]).success).toBe(false)
  })

  it('rejects a description missing a locale', () => {
    expect(
      approachSchema.safeParse([
        { ...point, description: { en: 'Text', fr: 'Texte' } },
      ]).success,
    ).toBe(false)
  })
})
