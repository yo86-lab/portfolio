import { expect, test } from '@playwright/test'

const headers = {
  Accept: 'application/json, text/event-stream',
  'Content-Type': 'application/json',
}

test('the MCP endpoint initializes and lists its tools', async ({
  request,
}) => {
  const initialize = await request.post('/mcp', {
    headers,
    data: {
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-06-18',
        capabilities: {},
        clientInfo: { name: 'e2e', version: '0.0.0' },
      },
    },
  })

  expect(initialize.status()).toBe(200)
  const { result } = await initialize.json()
  expect(result.serverInfo.name).toBe('portfolio')
  expect(result.capabilities).toHaveProperty('tools')

  const toolsList = await request.post('/mcp', {
    headers: { ...headers, 'MCP-Protocol-Version': result.protocolVersion },
    data: { jsonrpc: '2.0', id: 2, method: 'tools/list' },
  })

  expect(toolsList.status()).toBe(200)
  expect(await toolsList.json()).toEqual({
    jsonrpc: '2.0',
    id: 2,
    result: { tools: [] },
  })
})

test('the MCP endpoint refuses GET since it keeps no session', async ({
  request,
}) => {
  const response = await request.get('/mcp', {
    headers: { Accept: 'text/event-stream' },
  })

  expect(response.status()).toBe(405)
  expect(response.headers()['allow']).toBe('POST')
})

test('the MCP endpoint refuses a body over 64 KB with a readable error', async ({
  request,
}) => {
  const response = await request.post('/mcp', {
    headers,
    data: 'x'.repeat(64 * 1024 + 1),
  })

  expect(response.status()).toBe(413)
  expect(await response.json()).toMatchObject({ jsonrpc: '2.0', id: null })
})
