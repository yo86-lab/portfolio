import { absoluteUrl, defaultSiteUrl } from '#/utils/site-url'

function isProductionSite(siteUrl: string) {
  return new URL(siteUrl).hostname === new URL(defaultSiteUrl).hostname
}

export function robotsTxt(siteUrl: string) {
  const rules = isProductionSite(siteUrl)
    ? ['Allow: /', '', `Sitemap: ${absoluteUrl('/sitemap.xml', siteUrl)}`]
    : ['Disallow: /']

  return ['User-agent: *', ...rules, ''].join('\n')
}
