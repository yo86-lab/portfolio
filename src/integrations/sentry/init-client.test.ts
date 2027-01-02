import * as Sentry from '@sentry/tanstackstart-react'
import type { AnyRouter } from '@tanstack/react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { initSentryClient } from './init-client'

const { env } = vi.hoisted(() => ({
  env: {
    VITE_SENTRY_DSN: undefined as string | undefined,
    VITE_SENTRY_ENVIRONMENT: 'test',
  },
}))

vi.mock('#/env', () => ({ env }))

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

describe('initSentryClient', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    env.VITE_SENTRY_DSN = undefined
  })

  it('does nothing without a DSN', () => {
    initSentryClient(clientRouter)

    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('leaves server initialization to instrument.server.mjs', () => {
    env.VITE_SENTRY_DSN = dsn

    initSentryClient(serverRouter)

    expect(Sentry.init).not.toHaveBeenCalled()
  })

  it('initializes Sentry with router tracing in the browser', () => {
    env.VITE_SENTRY_DSN = dsn

    initSentryClient(clientRouter)

    expect(Sentry.init).toHaveBeenCalledExactlyOnceWith({
      dsn,
      environment: 'test',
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
