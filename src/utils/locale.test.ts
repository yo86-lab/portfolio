import { describe, expect, it } from 'vitest'

import { localeName } from './locale'

describe('localeName', () => {
  it('names each locale in its own language', () => {
    expect(localeName('en')).toBe('English')
    expect(localeName('fr')).toBe('Français')
    expect(localeName('es')).toBe('Español')
  })

  it('falls back to the code of an unknown locale', () => {
    expect(localeName('zz')).toBe('zz')
  })
})
