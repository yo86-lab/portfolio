import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { describe, expect, it } from 'vitest'

import { instructions } from './instructions'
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

  it('declares the tools capability and lists the project tools', async () => {
    const client = await connectClient()

    expect(client.getServerCapabilities()).toHaveProperty('tools')
    const { tools } = await client.listTools()
    expect(tools.map(({ name }) => name)).toEqual(
      expect.arrayContaining(['list_projects', 'get_project']),
    )
  })

  it('gives instructions that name only existing tools', async () => {
    const client = await connectClient()

    expect(client.getInstructions()).toBe(instructions)
    const { tools } = await client.listTools()
    expect(tools.map(({ name }) => name)).toEqual(
      expect.arrayContaining(instructions.match(/\b[a-z]+_[a-z]+\b/g) ?? []),
    )
  })

  it('answers a tool call', async () => {
    const client = await connectClient()

    expect(
      await client.callTool({
        name: 'get_project',
        arguments: { slug: 'unbusted' },
      }),
    ).toMatchObject({ structuredContent: { title: 'Unbusted' } })
  })

  it('offers the resume as its only resource', async () => {
    const client = await connectClient()

    const { resources } = await client.listResources()
    expect(resources.map(({ uri }) => uri)).toEqual(['portfolio://resume.pdf'])
  })

  it('builds a new server on each call', () => {
    expect(createMcpServer()).not.toBe(createMcpServer())
  })
})
