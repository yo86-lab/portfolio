import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { describe, expect, it, vi } from 'vitest'

import { getProfile, registerProfileTool } from './profile'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

async function connectClient() {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerProfileTool(server)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

describe('getProfile', () => {
  it('introduces the owner of the site in English', () => {
    expect(getProfile()).toEqual({
      name: 'Yoann Auroy',
      headline: 'Full-stack developer',
      today: 'Work-study student at Matera',
      location: 'Paris, France',
      languages: [
        { name: 'French', level: 'native' },
        { name: 'English', level: 'B2' },
        { name: 'Spanish', level: 'B2' },
      ],
      intro: expect.stringMatching(/^After ten years as an account manager/),
      goal: {
        title: expect.stringContaining('software architect'),
        reason: expect.stringContaining('design'),
        horizonYears: 1,
      },
      offScreen: expect.arrayContaining([
        { title: 'Poker', description: expect.any(String) },
      ]),
      url: 'https://yoannauroy.fr/about',
    })
  })

  it('separates the paragraphs of the introduction', () => {
    expect(getProfile().intro.split('\n\n')).toHaveLength(3)
  })
})

describe('registerProfileTool', () => {
  it('describes a read-only tool', async () => {
    const { tools } = await (await connectClient()).listTools()

    expect(tools).toEqual([
      expect.objectContaining({
        name: 'get_profile',
        title: 'Profile',
        annotations: expect.objectContaining({ readOnlyHint: true }),
      }),
    ])
  })

  it('answers get_profile', async () => {
    const client = await connectClient()

    const result = await client.callTool({ name: 'get_profile' })

    expect(result.isError).toBeUndefined()
    expect(result.structuredContent).toEqual(getProfile())
  })
})
