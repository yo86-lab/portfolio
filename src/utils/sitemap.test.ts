import { describe, expect, it } from 'vitest'

import { sitemapXml } from './sitemap'

describe('sitemapXml', () => {
  it('lists every page in every locale with its translations', () => {
    const alternates = `    <xhtml:link rel="alternate" hreflang="en" href="https://example.com/about"/>
    <xhtml:link rel="alternate" hreflang="fr" href="https://example.com/fr/about"/>
    <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es/about"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/about"/>`

    expect(sitemapXml(['/about'], 'https://example.com/'))
      .toBe(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>https://example.com/about</loc>
${alternates}
  </url>
  <url>
    <loc>https://example.com/fr/about</loc>
${alternates}
  </url>
  <url>
    <loc>https://example.com/es/about</loc>
${alternates}
  </url>
</urlset>
`)
  })

  it('escapes the addresses', () => {
    const xml = sitemapXml(['/'], `https://example.com/a&b<c>"d"'e'`)

    expect(xml).toContain(
      '<loc>https://example.com/a&amp;b&lt;c&gt;&quot;d&quot;&apos;e&apos;/</loc>',
    )
    expect(xml).toContain(
      'hreflang="fr" href="https://example.com/a&amp;b&lt;c&gt;&quot;d&quot;&apos;e&apos;/fr/"',
    )
  })
})
