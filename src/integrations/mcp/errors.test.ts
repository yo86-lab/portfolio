import { describe, expect, it } from 'vitest'

import {
  batchTooLarge,
  bodyTooLarge,
  internalError,
  methodNotAllowed,
  parseError,
  tooManyRequests,
} from './errors'

describe('MCP errors', () => {
  it.each([
    [methodNotAllowed(), 405, -32000, 'Method not allowed'],
    [parseError(), 400, -32700, 'Parse error: Invalid JSON'],
    [batchTooLarge(60), 400, -32600, 'Batch must not exceed 60 messages'],
    [
      bodyTooLarge(1024),
      413,
      -32000,
      'Request body must not exceed 1024 bytes',
    ],
    [tooManyRequests(1000), 429, -32000, 'Too many requests'],
    [internalError(), 500, -32603, 'Internal server error'],
  ])(
    'are JSON-RPC errors without an id',
    async (response, status, code, message) => {
      expect(response.status).toBe(status)
      expect(await response.json()).toEqual({
        jsonrpc: '2.0',
        error: { code, message },
        id: null,
      })
    },
  )

  it('lists the supported methods when one is refused', () => {
    expect(methodNotAllowed().headers.get('Allow')).toBe('POST, OPTIONS')
  })

  it('rounds the delay before a retry up to whole seconds', () => {
    expect(tooManyRequests(1001).headers.get('Retry-After')).toBe('2')
  })
})
