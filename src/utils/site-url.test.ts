import { describe, expect, it } from 'vitest'

import { absoluteUrl } from './site-url'

describe('absoluteUrl', () => {
  it('uses the default address of the site', () => {
    expect(absoluteUrl('/about')).toBe('https://yoannauroy.fr/about')
  })

  it('joins the path to a base url with or without a trailing slash', () => {
    for (const baseUrl of ['https://example.com', 'https://example.com/']) {
      expect(absoluteUrl('/projects/unbusted', baseUrl)).toBe(
        'https://example.com/projects/unbusted',
      )
    }
  })

  it('keeps the path of the base url', () => {
    expect(absoluteUrl('/about', 'https://example.com/portfolio/')).toBe(
      'https://example.com/portfolio/about',
    )
  })
})
