import { describe, expect, it } from 'vitest'

import { preflightResponse, withCors } from './cors'

describe('withCors', () => {
  it('opens a response to every origin, without credentials', () => {
    const response = withCors(new Response('hello', { status: 418 }))

    expect(response.status).toBe(418)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(response.headers.get('Access-Control-Expose-Headers')).toBe(
      'Retry-After',
    )
    expect(response.headers.has('Access-Control-Allow-Credentials')).toBe(false)
  })
})

describe('preflightResponse', () => {
  it('allows the methods and headers MCP clients send', () => {
    const { status, headers } = preflightResponse()

    expect(status).toBe(204)
    expect(headers.get('Access-Control-Allow-Methods')).toBe(
      'GET, POST, DELETE',
    )
    expect(headers.get('Access-Control-Allow-Headers')?.split(', ')).toEqual([
      'Content-Type',
      'Accept',
      'Mcp-Protocol-Version',
      'Mcp-Session-Id',
      'Last-Event-ID',
    ])
  })
})
