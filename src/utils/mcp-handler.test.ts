import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { describe, expect, it, vi } from 'vitest'

import { handleMcpRequest } from '#/utils/mcp-handler'

function createServer() {
  return new McpServer(
    { name: 'test', version: '0.0.0' },
    { capabilities: { tools: {} } },
  )
}

function postRequest(body: string) {
  return new Request('http://localhost/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
}

describe('handleMcpRequest', () => {
  it('forwards a JSON-RPC request to the server and returns its response', async () => {
    const request = postRequest(
      JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    )

    const response = await handleMcpRequest(request, createServer())

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ jsonrpc: '2.0', id: 1, result: {} })
  })

  it('answers with a JSON-RPC internal error when the body is not valid JSON', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    const response = await handleMcpRequest(
      postRequest('not json'),
      createServer(),
    )

    expect(response.status).toBe(500)
    expect(await response.json()).toMatchObject({
      jsonrpc: '2.0',
      error: { code: -32603, message: 'Internal server error' },
      id: null,
    })
    expect(consoleError).toHaveBeenCalledOnce()

    consoleError.mockRestore()
  })

  it('reports a thrown value that is not an Error as the error data', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const failingServer = {
      connect: () => Promise.reject('transport unavailable'),
    } as unknown as McpServer

    const response = await handleMcpRequest(
      postRequest(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' })),
      failingServer,
    )

    expect(response.status).toBe(500)
    expect(await response.json()).toMatchObject({
      error: { data: 'transport unavailable' },
    })

    consoleError.mockRestore()
  })
})
