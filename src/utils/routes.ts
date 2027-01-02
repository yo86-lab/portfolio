import type { SitePath } from '#/utils/site-url'

export interface RouteEntry {
  fullPath: string
  options: { component?: unknown }
}

function isDynamic(path: string) {
  return path.includes('$')
}

function pageRoutePaths(routes: Iterable<RouteEntry>) {
  const paths = new Set<string>()

  for (const route of routes) {
    if (route.options.component) {
      paths.add(route.fullPath.replace(/(.)\/$/, '$1'))
    }
  }

  return [...paths].sort() as SitePath[]
}

export function pagePaths(routes: Iterable<RouteEntry>) {
  return pageRoutePaths(routes).filter((path) => !isDynamic(path))
}

export function expandedPagePaths(
  routes: Iterable<RouteEntry>,
  dynamicPaths: Partial<Record<string, SitePath[]>>,
) {
  return pageRoutePaths(routes).flatMap((path) => {
    if (!isDynamic(path)) return [path]

    const expanded = dynamicPaths[path]
    if (!expanded) throw new Error(`No known pages for the route ${path}`)

    return expanded
  })
}
