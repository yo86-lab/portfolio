import { describe, expect, it } from 'vitest'

import { alternateUrls, localizedUrl } from './localized-url'

const siteUrl = 'https://example.com'

describe('localizedUrl', () => {
  it('prefixes every locale but the default one', () => {
    expect(localizedUrl('/about', 'en', siteUrl)).toBe(
      'https://example.com/about',
    )
    expect(localizedUrl('/about', 'fr', siteUrl)).toBe(
      'https://example.com/fr/about',
    )
    expect(localizedUrl('/projects/unbusted', 'es', siteUrl)).toBe(
      'https://example.com/es/projects/unbusted',
    )
  })

  it('gives the home page the address the site serves without a redirect', () => {
    expect(localizedUrl('/', 'en', siteUrl)).toBe('https://example.com/')
    expect(localizedUrl('/', 'fr', siteUrl)).toBe('https://example.com/fr/')
  })

  it('keeps the port and the path of the site url', () => {
    expect(
      localizedUrl('/about', 'fr', 'http://localhost:3000/portfolio/'),
    ).toBe('http://localhost:3000/portfolio/fr/about')
  })
})

describe('alternateUrls', () => {
  it('lists every locale, with English as the default version', () => {
    expect(alternateUrls('/about', siteUrl)).toEqual([
      { hrefLang: 'en', href: 'https://example.com/about' },
      { hrefLang: 'fr', href: 'https://example.com/fr/about' },
      { hrefLang: 'es', href: 'https://example.com/es/about' },
      { hrefLang: 'x-default', href: 'https://example.com/about' },
    ])
  })
})
