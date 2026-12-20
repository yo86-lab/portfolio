import { describe, expect, it, vi } from 'vitest'

import {
  parseTheme,
  readThemeCookie,
  saveTheme,
  serializeThemeCookie,
  themeAttribute,
} from './theme'

describe('parseTheme', () => {
  it.each(['system', 'light', 'dark'] as const)('keeps %s', (theme) => {
    expect(parseTheme(theme)).toBe(theme)
  })

  it.each([undefined, '', 'blue', 42])(
    'falls back to system for %s',
    (value) => {
      expect(parseTheme(value)).toBe('system')
    },
  )
})

describe('readThemeCookie', () => {
  it('reads the theme among other cookies', () => {
    expect(readThemeCookie('PARAGLIDE_LOCALE=fr; theme=dark; other=1')).toBe(
      'dark',
    )
  })

  it('ignores cookies whose name only ends with theme', () => {
    expect(readThemeCookie('color-theme=dark')).toBe('system')
  })

  it('falls back to system without a theme cookie', () => {
    expect(readThemeCookie('')).toBe('system')
  })

  it('falls back to system for an unknown value', () => {
    expect(readThemeCookie('theme=blue')).toBe('system')
  })
})

describe('serializeThemeCookie', () => {
  it('keeps the theme for a year on the whole site', () => {
    expect(serializeThemeCookie('light')).toBe(
      'theme=light; Path=/; Max-Age=31536000; SameSite=Lax',
    )
  })
})

describe('themeAttribute', () => {
  it('has no attribute for the system theme', () => {
    expect(themeAttribute('system')).toBeUndefined()
  })

  it('names a forced theme', () => {
    expect(themeAttribute('dark')).toBe('dark')
  })
})

describe('saveTheme', () => {
  const makeDocument = () => ({
    cookie: '',
    documentElement: {
      setAttribute: vi.fn(),
      removeAttribute: vi.fn(),
    },
  })

  it('stores a forced theme and sets data-theme', () => {
    const themeDocument = makeDocument()

    saveTheme(themeDocument, 'dark')

    expect(themeDocument.cookie).toBe(serializeThemeCookie('dark'))
    expect(themeDocument.documentElement.setAttribute).toHaveBeenCalledWith(
      'data-theme',
      'dark',
    )
    expect(themeDocument.documentElement.removeAttribute).not.toHaveBeenCalled()
  })

  it('stores the system theme and removes data-theme', () => {
    const themeDocument = makeDocument()

    saveTheme(themeDocument, 'system')

    expect(themeDocument.cookie).toBe(serializeThemeCookie('system'))
    expect(themeDocument.documentElement.removeAttribute).toHaveBeenCalledWith(
      'data-theme',
    )
    expect(themeDocument.documentElement.setAttribute).not.toHaveBeenCalled()
  })
})
