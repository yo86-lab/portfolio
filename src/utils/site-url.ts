export const defaultSiteUrl = 'https://yoannauroy.fr'

export type SitePath = `/${string}`

export function absoluteUrl(path: SitePath, baseUrl: string = defaultSiteUrl) {
  return `${baseUrl.replace(/\/+$/, '')}${path}`
}
