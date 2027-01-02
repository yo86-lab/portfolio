import { describe, expect, it } from 'vitest'

import { aboutStructuredData, homeStructuredData } from './structured-data'

const options = { locale: 'fr', siteUrl: 'https://example.com/' } as const

const person = {
  '@type': 'Person',
  '@id': 'https://example.com/#person',
  name: 'Yoann Auroy',
  jobTitle: 'Développeur full-stack',
  url: 'https://example.com/',
  image: expect.stringMatching(/^https:\/\/example\.com\/.*portrait.*\.webp$/),
  sameAs: [
    'https://github.com/Yoann-86',
    'https://www.linkedin.com/in/yoann-auroy',
  ],
}

describe('homeStructuredData', () => {
  it('presents the site and the person who publishes it', () => {
    expect(homeStructuredData(options)).toEqual({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': 'https://example.com/#website',
          name: 'Yoann Auroy',
          url: 'https://example.com/',
          inLanguage: ['en', 'fr', 'es'],
          publisher: { '@id': person['@id'] },
        },
        person,
      ],
    })
  })
})

describe('aboutStructuredData', () => {
  it('presents the page as the profile of the same person', () => {
    expect(aboutStructuredData(options)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://example.com/fr/about',
      inLanguage: 'fr',
      mainEntity: person,
    })
  })
})
