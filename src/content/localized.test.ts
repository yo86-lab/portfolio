import { describe, expect, it } from 'vitest'
import { z } from 'zod'

import { localize, localized } from './localized'

const greeting = { en: 'Hello', fr: 'Bonjour', es: 'Hola' }

describe('localized', () => {
  const schema = localized(z.string().min(1))

  it('accepts a value in every locale', () => {
    expect(schema.safeParse(greeting).success).toBe(true)
  })

  it('rejects a missing locale', () => {
    expect(schema.safeParse({ en: 'Hello', fr: 'Bonjour' }).success).toBe(false)
  })

  it('rejects an unknown locale', () => {
    expect(schema.safeParse({ ...greeting, de: 'Hallo' }).success).toBe(false)
  })

  it('validates each value with the given schema', () => {
    expect(schema.safeParse({ ...greeting, es: '' }).success).toBe(false)
  })
})

describe('localize', () => {
  it('picks the value of the given locale', () => {
    expect(localize(greeting, 'en')).toBe('Hello')
    expect(localize(greeting, 'fr')).toBe('Bonjour')
    expect(localize(greeting, 'es')).toBe('Hola')
  })

  it('keeps the type of the value', () => {
    const paragraphs = { en: ['One'], fr: ['Un'], es: ['Uno'] }

    expect(localize(paragraphs, 'fr')).toEqual(['Un'])
  })
})
