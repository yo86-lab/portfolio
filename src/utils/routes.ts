export interface RouteEntry {
  fullPath: string
  options: { component?: unknown }
}

export function pagePaths(routes: Iterable<RouteEntry>) {
  const paths = new Set<string>()

  for (const route of routes) {
    if (route.options.component) paths.add(route.fullPath)
  }

  return [...paths].sort()
}
