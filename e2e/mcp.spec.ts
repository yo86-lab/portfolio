import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'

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
  expect(response.headers()['allow']).toBe('POST, OPTIONS')
})

test('the MCP endpoint answers the preflight of a browser client', async ({
  request,
}) => {
  const response = await request.fetch('/mcp', {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:6274',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type,mcp-protocol-version',
    },
  })

  expect(response.status()).toBe(204)
  expect(response.headers()).toMatchObject({
    'access-control-allow-origin': '*',
    'access-control-allow-methods': expect.stringContaining('POST'),
    'access-control-allow-headers': expect.stringContaining(
      'Mcp-Protocol-Version',
    ),
  })
})

test('a page from another origin can call the MCP endpoint', async ({
  page,
  baseURL,
}) => {
  const client = createServer((_, response) => {
    response.setHeader('Content-Type', 'text/html')
    response.end('<title>MCP client</title>')
  })
  await new Promise<void>((resolve) => client.listen(0, resolve))
  const { port } = client.address() as AddressInfo
  await page.goto(`http://localhost:${port}/`)

  const answer = await page.evaluate(async (url) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json, text/event-stream',
        'Content-Type': 'application/json',
        'Mcp-Protocol-Version': '2025-06-18',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
    })
    return { status: response.status, body: await response.json() }
  }, `${baseURL}/mcp`)
  client.close()

  expect(answer).toEqual({
    status: 200,
    body: { jsonrpc: '2.0', id: 1, result: {} },
  })
})

test('the MCP endpoint refuses a body over 64 KB with a readable error', async ({
  request,
}) => {
  const response = await request.post('/mcp', {
    headers,
    data: 'x'.repeat(64 * 1024 + 1),
  })

  expect(response.status()).toBe(413)
  expect(response.headers()['access-control-allow-origin']).toBe('*')
  expect(await response.json()).toMatchObject({ jsonrpc: '2.0', id: null })
})
