import { env } from '#/env'
import { absoluteUrl } from '#/utils/site-url'
import type { SitePath } from '#/utils/site-url'

export function serverUrl(path: SitePath) {
  return absoluteUrl(path, env.SERVER_URL)
}
