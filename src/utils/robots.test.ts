import { describe, expect, it } from 'vitest'

import { robotsTxt } from './robots'
import { defaultSiteUrl } from './site-url'

describe('robotsTxt', () => {
  it('opens the production site and points to its sitemap', () => {
    expect(robotsTxt(defaultSiteUrl)).toBe(
      'User-agent: *\nAllow: /\n\nSitemap: https://yoannauroy.fr/sitemap.xml\n',
    )
  })

  it('recognizes the production domain however its url is written', () => {
    for (const siteUrl of [
      'https://yoannauroy.fr/',
      'http://yoannauroy.fr',
      'https://YoannAuroy.fr:443',
    ]) {
      expect(robotsTxt(siteUrl)).toContain('Allow: /\n')
    }
  })

  it('closes every other site', () => {
    for (const siteUrl of [
      'https://staging.yoannauroy.fr',
      'https://yoannauroy.fr.example.com',
      'http://localhost:3000',
    ]) {
      expect(robotsTxt(siteUrl)).toBe('User-agent: *\nDisallow: /\n')
    }
  })
})
