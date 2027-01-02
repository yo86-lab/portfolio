import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { serverInstructions } from './instructions'
import { createMcpServer, mcpServerInfo } from './server'

const { env } = vi.hoisted(() => ({
  env: { RESEND_API_KEY: undefined as string | undefined },
}))

vi.mock('#/env', () => ({ env }))

beforeEach(() => {
  env.RESEND_API_KEY = undefined
})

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

  it.each([
    { title: 'without', apiKey: undefined, canSendEmail: false },
    { title: 'with', apiKey: 're_key', canSendEmail: true },
  ])(
    'gives instructions that name only existing tools $title an email key',
    async ({ apiKey, canSendEmail }) => {
      env.RESEND_API_KEY = apiKey
      const client = await connectClient()
      const instructions = serverInstructions({ canSendEmail })

      expect(client.getInstructions()).toBe(instructions)
      const { tools } = await client.listTools()
      const names = tools.map(({ name }) => name)
      expect(names).toEqual(
        expect.arrayContaining(instructions.match(/\b[a-z]+_[a-z]+\b/g) ?? []),
      )
      expect(names.includes('send_email')).toBe(canSendEmail)
    },
  )

  it.each([
    { title: 'without', apiKey: undefined, snapshot: 'without-email-key' },
    { title: 'with', apiKey: 're_key', snapshot: 'with-email-key' },
  ])(
    'keeps the contract read by the agents $title an email key',
    async ({ apiKey, snapshot }) => {
      env.RESEND_API_KEY = apiKey
      const client = await connectClient()

      const contract = {
        instructions: client.getInstructions(),
        ...(await client.listTools()),
        ...(await client.listResources()),
      }

      await expect(
        `${JSON.stringify(contract, null, 2)}\n`,
      ).toMatchFileSnapshot(`./contract/${snapshot}.json`)
    },
  )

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
