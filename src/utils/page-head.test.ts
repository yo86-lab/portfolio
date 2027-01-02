import { describe, expect, it } from 'vitest'

import { notFoundHead, pageHead, withOwner } from './page-head'

const options = {
  path: '/about',
  title: 'À propos',
  description: 'Mon parcours',
  type: 'website',
  image: { src: '/assets/general.png', alt: 'Yoann Auroy' },
  locale: 'fr',
  siteUrl: 'https://example.com',
} as const

const head = pageHead(options)

describe('withOwner', () => {
  it('signs the title with the name of the owner', () => {
    expect(withOwner('About')).toBe('About · Yoann Auroy')
  })
})

describe('pageHead', () => {
  it('describes the page to search engines and social networks', () => {
    expect(head.meta).toEqual([
      { title: 'À propos' },
      { name: 'description', content: 'Mon parcours' },
      { property: 'og:title', content: 'À propos' },
      { property: 'og:description', content: 'Mon parcours' },
      { property: 'og:url', content: 'https://example.com/fr/about' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Yoann Auroy' },
      { property: 'og:locale', content: 'fr_FR' },
      { name: '', property: 'og:locale:alternate', content: 'en_US' },
      { name: '', property: 'og:locale:alternate', content: 'es_ES' },
      {
        property: 'og:image',
        content: 'https://example.com/assets/general.png',
      },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'Yoann Auroy' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ])
  })

  it('links to its own address and to every language', () => {
    expect(head.links).toEqual([
      { rel: 'canonical', href: 'https://example.com/fr/about' },
      {
        rel: 'alternate',
        hrefLang: 'en',
        href: 'https://example.com/about',
      },
      {
        rel: 'alternate',
        hrefLang: 'fr',
        href: 'https://example.com/fr/about',
      },
      {
        rel: 'alternate',
        hrefLang: 'es',
        href: 'https://example.com/es/about',
      },
      {
        rel: 'alternate',
        hrefLang: 'x-default',
        href: 'https://example.com/about',
      },
    ])
  })
})

describe('pageHead with structured data', () => {
  it('adds the data as a script that cannot close its own tag', () => {
    const structuredData = { name: '</script>' }
    const { scripts } = pageHead({ ...options, structuredData })

    expect(scripts).toEqual([
      {
        type: 'application/ld+json',
        children: String.raw`{"name":"\u003c/script>"}`,
      },
    ])
    expect(JSON.parse(scripts[0].children)).toEqual(structuredData)
  })

  it('adds no script without data', () => {
    expect(head.scripts).toEqual([])
  })
})

describe('notFoundHead', () => {
  it('keeps the page out of search engines, without any link', () => {
    const notFound = notFoundHead()

    expect(notFound.meta).toContainEqual({
      title: 'This page doesn’t exist · Yoann Auroy',
    })
    expect(notFound.meta).toContainEqual({ name: 'robots', content: 'noindex' })
    expect(notFound).not.toHaveProperty('links')
  })
})
