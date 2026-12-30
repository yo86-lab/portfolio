import { LATEST_PROTOCOL_VERSION } from '@modelcontextprotocol/sdk/types.js'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

import { createMcpRequestHandler } from './handle-request'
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
  return { handle: createMcpRequestHandler({ createServer, report }), report }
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

  it('lists its tools', async () => {
    const { handle } = createHandler()

    const response = await handle(
      post({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
    )

    expect(await response.json()).toEqual({
      jsonrpc: '2.0',
      id: 2,
      result: {
        tools: expect.arrayContaining([
          expect.objectContaining({ name: 'list_projects' }),
        ]),
      },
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
      { jsonrpc: '2.0', id: 5, result: { tools: expect.any(Array) } },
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
      expect(response.headers.get('Allow')).toBe('POST')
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
