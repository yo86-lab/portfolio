import portrait from '#/assets/portrait/portrait.webp'
import { profile } from '#/content/profile'
import { site } from '#/content/site'
import { locales } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'
import { localizedUrl } from '#/utils/localized-url'
import { absoluteUrl } from '#/utils/site-url'
import type { SitePath } from '#/utils/site-url'

interface StructuredDataOptions {
  locale: Locale
  siteUrl: string
}

const context = 'https://schema.org'

function personId(siteUrl: string) {
  return absoluteUrl('/#person', siteUrl)
}

function person({ locale, siteUrl }: StructuredDataOptions) {
  return {
    '@type': 'Person',
    '@id': personId(siteUrl),
    name: site.owner,
    jobTitle: profile.headline({}, { locale }),
    url: absoluteUrl('/', siteUrl),
    image: absoluteUrl(portrait as SitePath, siteUrl),
    sameAs: [site.github, site.linkedin],
  }
}

export function homeStructuredData(options: StructuredDataOptions) {
  const { siteUrl } = options

  return {
    '@context': context,
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': absoluteUrl('/#website', siteUrl),
        name: site.owner,
        url: absoluteUrl('/', siteUrl),
        inLanguage: [...locales],
        publisher: { '@id': personId(siteUrl) },
      },
      person(options),
    ],
  }
}

export function aboutStructuredData(options: StructuredDataOptions) {
  const { locale, siteUrl } = options

  return {
    '@context': context,
    '@type': 'ProfilePage',
    url: localizedUrl('/about', locale, siteUrl),
    inLanguage: locale,
    mainEntity: person(options),
  }
}
