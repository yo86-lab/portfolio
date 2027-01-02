import * as Sentry from '@sentry/tanstackstart-react'
import type { AnyRouter } from '@tanstack/react-router'

import { readSentryConfig } from '#/integrations/sentry/browser-config'

export function initSentryClient(router: AnyRouter) {
  if (router.isServer) return

  const { dsn, environment } = readSentryConfig(
    document.documentElement.dataset,
  )
  if (!dsn) return

  Sentry.init({
    dsn,
    environment,
    dataCollection: {
      userInfo: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    integrations: [Sentry.tanstackRouterBrowserTracingIntegration(router)],
    tracesSampleRate: 0.1,
  })
}
