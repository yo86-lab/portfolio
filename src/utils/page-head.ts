import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { locales } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'
import { alternateUrls, localizedUrl } from '#/utils/localized-url'
import { absoluteUrl } from '#/utils/site-url'
import type { SitePath } from '#/utils/site-url'

const openGraphLocales: Record<Locale, string> = {
  en: 'en_US',
  fr: 'fr_FR',
  es: 'es_ES',
}

const openGraphImage = { type: 'image/png', width: '1200', height: '630' }

const keptByRouterDeduplication = { name: '' }

export interface PageSeo {
  path: SitePath
  title: string
  description: string
  type: 'website' | 'article'
  image: { src: string; alt: string }
}

interface PageHeadOptions extends PageSeo {
  structuredData?: object
  locale: Locale
  siteUrl: string
}

export function withOwner(title: string) {
  return `${title} · ${site.owner}`
}

function structuredDataScript(data: object) {
  return {
    type: 'application/ld+json',
    children: JSON.stringify(data).replaceAll('<', String.raw`\u003c`),
  }
}

export function pageHead({
  path,
  title,
  description,
  type,
  image,
  locale,
  siteUrl,
  structuredData,
}: PageHeadOptions) {
  const url = localizedUrl(path, locale, siteUrl)
  const otherLocales = locales.filter((other) => other !== locale)

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:type', content: type },
      { property: 'og:site_name', content: site.owner },
      { property: 'og:locale', content: openGraphLocales[locale] },
      ...otherLocales.map((other) => ({
        ...keptByRouterDeduplication,
        property: 'og:locale:alternate',
        content: openGraphLocales[other],
      })),
      {
        property: 'og:image',
        content: absoluteUrl(image.src as SitePath, siteUrl),
      },
      { property: 'og:image:type', content: openGraphImage.type },
      { property: 'og:image:width', content: openGraphImage.width },
      { property: 'og:image:height', content: openGraphImage.height },
      { property: 'og:image:alt', content: image.alt },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [
      { rel: 'canonical', href: url },
      ...alternateUrls(path, siteUrl).map((alternate) => ({
        rel: 'alternate',
        ...alternate,
      })),
    ],
    scripts: structuredData ? [structuredDataScript(structuredData)] : [],
  }
}

export function notFoundHead() {
  return {
    meta: [
      { title: withOwner(m.error_not_found_title()) },
      { name: 'description', content: m.error_not_found_description() },
      { name: 'robots', content: 'noindex' },
    ],
  }
}
