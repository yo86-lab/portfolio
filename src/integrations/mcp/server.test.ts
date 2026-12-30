import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { describe, expect, it } from 'vitest'

import { createMcpServer, mcpServerInfo } from './server'

async function connectClient() {
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await createMcpServer().connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

describe('createMcpServer', () => {
  it('introduces itself as the portfolio server', async () => {
    const client = await connectClient()

    expect(client.getServerVersion()).toEqual(mcpServerInfo)
  })

  it('declares the tools capability before any tool is registered', async () => {
    const client = await connectClient()

    expect(client.getServerCapabilities()).toHaveProperty('tools')
    expect(await client.listTools()).toEqual({ tools: [] })
  })

  it('builds a new server on each call', () => {
    expect(createMcpServer()).not.toBe(createMcpServer())
  })
})
