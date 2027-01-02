import { locales } from '#/paraglide/runtime'
import { alternateUrls, localizedUrl } from '#/utils/localized-url'
import type { SitePath } from '#/utils/site-url'

const xmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

function escapeXml(text: string) {
  return text.replace(/[&<>"']/g, (character) => xmlEntities[character])
}

function urlEntries(path: SitePath, siteUrl: string) {
  const alternates = alternateUrls(path, siteUrl).map(
    ({ hrefLang, href }) =>
      `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${escapeXml(href)}"/>`,
  )

  return locales.flatMap((locale) => [
    '  <url>',
    `    <loc>${escapeXml(localizedUrl(path, locale, siteUrl))}</loc>`,
    ...alternates,
    '  </url>',
  ])
}

export function sitemapXml(paths: SitePath[], siteUrl: string) {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...paths.flatMap((path) => urlEntries(path, siteUrl)),
    '</urlset>',
    '',
  ].join('\n')
}
