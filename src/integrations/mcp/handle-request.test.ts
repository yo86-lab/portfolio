import { LATEST_PROTOCOL_VERSION } from '@modelcontextprotocol/sdk/types.js'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import {
  createMcpRequestHandler,
  maxBodyBytes,
  mcpRateLimit,
} from './handle-request'
import { createMcpServer } from './server'

const initializeMessage = {
  jsonrpc: '2.0',
  id: 1,
  method: 'initialize',
  params: {
    protocolVersion: LATEST_PROTOCOL_VERSION,
    capabilities: {},
    clientInfo: { name: 'test-client', version: '0.0.0' },
  },
}

function post(body: unknown) {
  return new Request('http://localhost/mcp', {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

function createHandler(createServer = createMcpServer) {
  const report = vi.fn()
  const handleFor = createMcpRequestHandler({ createServer, report })
  return {
    handle: (request: Request) => handleFor(request, '203.0.113.7'),
    report,
  }
}

function createServerWithSlowTool() {
  const server = createMcpServer()
  server.registerTool(
    'slow_echo',
    { inputSchema: { text: z.string() } },
    async ({ text }) => {
      await new Promise((resolve) => setTimeout(resolve, 50))
      return { content: [{ type: 'text', text }] }
    },
  )
  return server
}

describe('createMcpRequestHandler', () => {
  it('answers initialize with the server info and its tools capability', async () => {
    const { handle } = createHandler()

    const response = await handle(post(initializeMessage))

    expect(response.status).toBe(200)
    expect(response.headers.get('Mcp-Session-Id')).toBeNull()
    expect(await response.json()).toMatchObject({
      jsonrpc: '2.0',
      id: 1,
      result: {
        serverInfo: { name: 'portfolio' },
        capabilities: { tools: {} },
      },
    })
  })

  it('lists no tools yet', async () => {
    const { handle } = createHandler()

    const response = await handle(
      post({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    )

    expect(await response.json()).toEqual({
      jsonrpc: '2.0',
      id: 2,
      result: { tools: [] },
    })
  })

  it('waits for an asynchronous tool before answering', async () => {
    const { handle } = createHandler(createServerWithSlowTool)

    const response = await handle(
      post({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'slow_echo', arguments: { text: 'hello' } },
      }),
    )

    expect(await response.json()).toMatchObject({
      id: 3,
      result: { content: [{ type: 'text', text: 'hello' }] },
    })
  })

  it('answers each request of a batch', async () => {
    const { handle } = createHandler()

    const response = await handle(
      post([
        { jsonrpc: '2.0', id: 4, method: 'ping' },
        { jsonrpc: '2.0', id: 5, method: 'tools/list' },
      ]),
    )

    expect(await response.json()).toEqual([
      { jsonrpc: '2.0', id: 4, result: {} },
      { jsonrpc: '2.0', id: 5, result: { tools: [] } },
    ])
  })

  it('accepts a notification without a response body', async () => {
    const { handle } = createHandler()

    const response = await handle(
      post({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    )

    expect(response.status).toBe(202)
    expect(await response.text()).toBe('')
  })

  it.each([
    ['a body that is not JSON', 'not json'],
    ['a message that is not JSON-RPC', { hello: 'world' }],
  ])('rejects %s as a parse error', async (_, body) => {
    const { handle, report } = createHandler()

    const response = await handle(post(body))

    expect(response.status).toBe(400)
    expect(await response.json()).toMatchObject({
      jsonrpc: '2.0',
      error: { code: -32700 },
      id: null,
    })
    expect(report).not.toHaveBeenCalled()
  })

  it.each(['GET', 'DELETE'])(
    'answers %s with 405 since the server keeps no session',
    async (method) => {
      const { handle } = createHandler()

      const response = await handle(
        new Request('http://localhost/mcp', {
          method,
          headers: { Accept: 'text/event-stream' },
        }),
      )

      expect(response.status).toBe(405)
      expect(response.headers.get('Allow')).toBe('POST, OPTIONS')
      expect(await response.json()).toEqual({
        jsonrpc: '2.0',
        error: { code: -32000, message: 'Method not allowed' },
        id: null,
      })
    },
  )

  it('reports an internal error and answers without its details', async () => {
    const error = new Error('database password is hunter2')
    const { handle, report } = createHandler(() => {
      throw error
    })

    const response = await handle(post(initializeMessage))
    const body = await response.text()

    expect(response.status).toBe(500)
    expect(JSON.parse(body)).toEqual({
      jsonrpc: '2.0',
      error: { code: -32603, message: 'Internal server error' },
      id: null,
    })
    expect(body).not.toContain('hunter2')
    expect(report).toHaveBeenCalledWith(error)
  })
})

const ping = { jsonrpc: '2.0', id: 1, method: 'ping' }

function createLimitedHandler(limit: number) {
  let time = 0
  const report = vi.fn()
  const createServer = vi.fn(createMcpServer)
  const handle = createMcpRequestHandler({
    createServer,
    report,
    rateLimit: { limit, windowMs: 60_000, now: () => time },
  })
  const advance = (ms: number) => {
    time += ms
  }
  return { handle, report, createServer, advance }
}

describe('MCP rate limit', () => {
  it('leaves room for several connections and tool calls per minute', () => {
    expect(mcpRateLimit).toEqual({ limit: 60, windowMs: 60_000 })
  })

  it('refuses requests over the limit until the window has passed', async () => {
    const { handle, report, createServer, advance } = createLimitedHandler(2)

    expect((await handle(post(ping), 'a')).status).toBe(200)
    advance(10_500)
    expect((await handle(post(ping), 'a')).status).toBe(200)
    const refused = await handle(post(ping), 'a')

    expect(refused.status).toBe(429)
    expect(refused.headers.get('Retry-After')).toBe('50')
    expect(await refused.json()).toEqual({
      jsonrpc: '2.0',
      error: { code: -32000, message: 'Too many requests' },
      id: null,
    })
    expect(report).not.toHaveBeenCalled()
    expect(createServer).toHaveBeenCalledTimes(2)

    advance(49_500)
    expect((await handle(post(ping), 'a')).status).toBe(200)
  })

  it('counts each client separately', async () => {
    const { handle } = createLimitedHandler(1)

    expect((await handle(post(ping), 'a')).status).toBe(200)
    expect((await handle(post(ping), 'b')).status).toBe(200)
    expect((await handle(post(ping), 'a')).status).toBe(429)
  })

  it('counts every message of a batch', async () => {
    const { handle } = createLimitedHandler(3)

    expect((await handle(post([ping, ping]), 'a')).status).toBe(200)
    expect((await handle(post([ping, ping]), 'a')).status).toBe(429)
    expect((await handle(post(ping), 'a')).status).toBe(200)
    expect((await handle(post(ping), 'a')).status).toBe(429)
  })

  it('refuses for good a batch that could never fit in the limit', async () => {
    const { handle, createServer } = createLimitedHandler(2)

    const response = await handle(post([ping, ping, ping]), 'a')

    expect(response.status).toBe(400)
    expect(response.headers.has('Retry-After')).toBe(false)
    expect(await response.json()).toMatchObject({
      error: { code: -32600, message: 'Batch must not exceed 2 messages' },
      id: null,
    })
    expect(createServer).not.toHaveBeenCalled()
  })

  it('counts refused bodies but neither preflights nor other methods', async () => {
    const { handle } = createLimitedHandler(1)
    const send = (method: string) =>
      handle(new Request('http://localhost/mcp', { method }), 'a')

    expect((await send('OPTIONS')).status).toBe(204)
    expect((await send('GET')).status).toBe(405)
    expect((await handle(post('not json'), 'a')).status).toBe(400)
    expect((await handle(post(ping), 'a')).status).toBe(429)
  })
})

describe('MCP body size', () => {
  const oversizedBody = 'x'.repeat(maxBodyBytes + 1)

  it.each([
    ['with', { 'Content-Length': String(oversizedBody.length) }],
    ['without', undefined],
  ])('refuses a body over 64 KB %s Content-Length', async (_, headers) => {
    const { handle, report } = createHandler()

    const response = await handle(
      new Request('http://localhost/mcp', {
        method: 'POST',
        headers,
        body: oversizedBody,
      }),
    )

    expect(response.status).toBe(413)
    expect(await response.json()).toEqual({
      jsonrpc: '2.0',
      error: {
        code: -32000,
        message: 'Request body must not exceed 65536 bytes',
      },
      id: null,
    })
    expect(report).not.toHaveBeenCalled()
  })
})

describe('MCP CORS', () => {
  it('answers a preflight', async () => {
    const { handle } = createHandler()

    const response = await handle(
      new Request('http://localhost/mcp', { method: 'OPTIONS' }),
    )

    expect(response.status).toBe(204)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(response.headers.get('Access-Control-Allow-Methods')).toContain(
      'POST',
    )
  })

  it.each([
    [200, post(ping), createMcpServer],
    [400, post('not json'), createMcpServer],
    [405, new Request('http://localhost/mcp'), createMcpServer],
    [413, post('x'.repeat(maxBodyBytes + 1)), createMcpServer],
    [
      500,
      post(ping),
      () => {
        throw new Error('broken')
      },
    ],
  ])('opens a %i answer to every origin', async (status, request, server) => {
    const { handle } = createHandler(server)

    const response = await handle(request)

    expect(response.status).toBe(status)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
  })

  it('lets browsers read when to retry after a 429', async () => {
    const { handle } = createLimitedHandler(1)
    await handle(post(ping), 'a')

    const response = await handle(post(ping), 'a')

    expect(response.status).toBe(429)
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(response.headers.get('Access-Control-Expose-Headers')).toContain(
      'Retry-After',
    )
  })
})
