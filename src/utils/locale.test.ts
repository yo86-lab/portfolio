import { describe, expect, it } from 'vitest'

import { capitalize, localeName } from './locale'

describe('capitalize', () => {
  it('raises only the first letter', () => {
    expect(capitalize('français natif, anglais B2', 'fr')).toBe(
      'Français natif, anglais B2',
    )
  })
})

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
