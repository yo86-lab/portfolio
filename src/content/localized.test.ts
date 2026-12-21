import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { localize, localized } from './localized'

const greeting = { en: 'Hello', fr: 'Bonjour', es: 'Hola' }

describe('localized', () => {
  const schema = localized(z.string())

  it('accepts a value in every locale', () => {
    expect(schema.safeParse(greeting).success).toBe(true)
  })
})

describe('localize', () => {
  it('picks the value of the given locale', () => {
    expect(localize(greeting, 'en')).toBe('Hello')
    expect(localize(greeting, 'fr')).toBe('Bonjour')
    expect(localize(greeting, 'es')).toBe('Hola')
  })
})
