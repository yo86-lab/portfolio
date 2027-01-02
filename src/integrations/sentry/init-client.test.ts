import * as Sentry from '@sentry/tanstackstart-react'
import type { AnyRouter } from '@tanstack/react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { initSentryClient } from './init-client'

vi.mock('@sentry/tanstackstart-react', () => ({
  init: vi.fn(),
  tanstackRouterBrowserTracingIntegration: vi.fn((router: AnyRouter) => ({
    name: 'BrowserTracing',
    router,
  })),
}))

const dsn = 'https://key@o0.ingest.sentry.io/0'
const clientRouter = { isServer: false } as AnyRouter
const serverRouter = { isServer: true } as AnyRouter

function stubPage(dataset: DOMStringMap) {
  vi.stubGlobal('document', { documentElement: { dataset } })
}

describe('initSentryClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('does nothing without a DSN', () => {
    stubPage({})

    initSentryClient(clientRouter)

    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('leaves server initialization to instrument.server.mjs', () => {
    initSentryClient(serverRouter)

    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('initializes Sentry in the browser with the values of the page and router tracing', () => {
    stubPage({ sentryDsn: dsn, sentryEnvironment: 'staging' })

    initSentryClient(clientRouter)

    expect(Sentry.init).toHaveBeenCalledExactlyOnceWith({
      dsn,
      environment: 'staging',
      dataCollection: {
        userInfo: false,
        httpBodies: [],
        urlQueryParams: false,
      },
      integrations: [{ name: 'BrowserTracing', router: clientRouter }],
      tracesSampleRate: 0.1,
    })
  })
})
