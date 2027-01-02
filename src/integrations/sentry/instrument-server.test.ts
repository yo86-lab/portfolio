import * as Sentry from '@sentry/tanstackstart-react'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('@sentry/tanstackstart-react', () => ({ init: vi.fn() }))

afterEach(() => {
  vi.unstubAllEnvs()
})

it('keeps the arguments and results of MCP tools out of the server traces', async () => {
  vi.stubEnv('VITE_SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0')

  await import('../../../instrument.server.mjs')

  expect(Sentry.init).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({
      dataCollection: {
        userInfo: false,
        httpBodies: [],
        mcp: { inputs: false, outputs: false },
      },
    }),
  )
})
