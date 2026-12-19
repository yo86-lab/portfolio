import handler from '@tanstack/react-start/server-entry'

import { paraglideMiddleware } from '#/paraglide/server'

// Detects the locale from the URL (e.g. /fr/...) for every server request.
// See https://github.com/TanStack/router/tree/main/examples/react/start-i18n-paraglide
export default {
  fetch(req: Request): Promise<Response> {
    return paraglideMiddleware(req, () => handler.fetch(req))
  },
}
