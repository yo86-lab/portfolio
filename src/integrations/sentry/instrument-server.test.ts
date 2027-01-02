import * as Sentry from '@sentry/tanstackstart-react'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@sentry/tanstackstart-react', () => ({ init: vi.fn() }))

afterEach(() => {
  vi.unstubAllEnvs()
})

it('keeps query parameters, the referer and the content of MCP calls out of the server traces', async () => {
  vi.stubEnv('VITE_SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0')

  await import('../../../instrument.server.mjs')

  expect(Sentry.init).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      dataCollection: {
        userInfo: false,
        httpBodies: [],
        urlQueryParams: false,
        httpHeaders: { request: { deny: ['referer'] } },
        mcp: { inputs: false, outputs: false },
      },
    }),
  )
})
