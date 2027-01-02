import * as Sentry from '@sentry/tanstackstart-react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('@sentry/tanstackstart-react', () => ({ init: vi.fn() }))

beforeEach(async () => {
  vi.resetModules()
  vi.mocked(Sentry.init).mockClear()
  vi.stubEnv('VITE_SENTRY_DSN', 'https://key@o0.ingest.sentry.io/0')

  await import('../../../instrument.server.mjs')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

it('keeps query parameters, the referer and the content of MCP calls out of the server traces', () => {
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

it('keeps every occurrence of an error, so that each reference shown can be found', () => {
  const { integrations } = vi.mocked(Sentry.init).mock.calls[0]?.[0] ?? {}
  const defaults = [{ name: 'Http' }, { name: 'Dedupe' }]

  expect(integrations).toBeTypeOf('function')
  expect(typeof integrations === 'function' && integrations(defaults)).toEqual([
    { name: 'Http' },
  ])
})
