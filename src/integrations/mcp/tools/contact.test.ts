import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { describe, expect, it, vi } from 'vitest'

import { getContact, registerContactTool } from './contact'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

async function connectClient() {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerContactTool(server)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

describe('getContact', () => {
  it('gives the public addresses, without the resume', () => {
    expect(getContact()).toEqual({
      email: 'yoann.ar.pro@gmail.com',
      linkedin: 'https://www.linkedin.com/in/yoann-auroy',
      github: 'https://github.com/Yoann-86',
      website: 'https://yoannauroy.fr/',
    })
  })
})

describe('registerContactTool', () => {
  it('describes a read-only tool', async () => {
    const { tools } = await (await connectClient()).listTools()

    expect(tools).toEqual([
      expect.objectContaining({
        name: 'get_contact',
        title: 'Contact',
        annotations: expect.objectContaining({ readOnlyHint: true }),
      }),
    ])
  })

  it('answers get_contact', async () => {
    const client = await connectClient()

    const result = await client.callTool({ name: 'get_contact' })

    expect(result.isError).toBeUndefined()
    expect(result.structuredContent).toEqual(getContact())
  })
})
