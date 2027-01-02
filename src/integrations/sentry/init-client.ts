import * as Sentry from '@sentry/tanstackstart-react'
import type { AnyRouter } from '@tanstack/react-router'

import { env } from '#/env'

export function initSentryClient(router: AnyRouter) {
  if (router.isServer || !env.VITE_SENTRY_DSN) return

  Sentry.init({
    dsn: env.VITE_SENTRY_DSN,
    environment: env.VITE_SENTRY_ENVIRONMENT,
    dataCollection: {
      userInfo: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
    tracesSampleRate: 0.1,
  })
}
