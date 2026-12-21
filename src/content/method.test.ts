import { describe, expect, it } from 'vitest'

import { method, methodSchema } from './method'

const step = {
  actor: { en: 'me', fr: 'moi', es: 'yo' },
  title: { en: 'Title', fr: 'Titre', es: 'Título' },
  description: { en: 'Text', fr: 'Texte', es: 'Texto' },
  tools: { en: ['Tool'], fr: ['Outil'], es: ['Herramienta'] },
}

describe('method', () => {
  it('passes its schema', () => {
    expect(methodSchema.safeParse(method).success).toBe(true)
  })
})

describe('methodSchema', () => {
  it('accepts steps with every locale', () => {
    expect(methodSchema.safeParse([step]).success).toBe(true)
  })

  it('rejects an empty list', () => {
    expect(methodSchema.safeParse([]).success).toBe(false)
  })

  it('rejects a step without tools in a locale', () => {
    expect(
      methodSchema.safeParse([
        { ...step, tools: { en: ['Tool'], fr: [], es: ['Herramienta'] } },
      ]).success,
    ).toBe(false)
  })

  it('rejects an actor missing a locale', () => {
    expect(
      methodSchema.safeParse([{ ...step, actor: { en: 'me' } }]).success,
    ).toBe(false)
  })
})
