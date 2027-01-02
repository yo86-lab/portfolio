import { baseLocale, locales, localizeUrl } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'
import { absoluteUrl, defaultSiteUrl } from '#/utils/site-url'
import type { SitePath } from '#/utils/site-url'

export function localizedUrl(path: SitePath, locale: Locale, siteUrl: string) {
  const { pathname } = localizeUrl(new URL(path, defaultSiteUrl), { locale })

  return absoluteUrl(pathname as SitePath, siteUrl)
}

export function alternateUrls(path: SitePath, siteUrl: string) {
  return [
    ...locales.map((locale) => ({
      hrefLang: locale,
      href: localizedUrl(path, locale, siteUrl),
    })),
    { hrefLang: 'x-default', href: localizedUrl(path, baseLocale, siteUrl) },
  ]
}
