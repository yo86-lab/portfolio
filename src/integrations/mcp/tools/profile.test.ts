import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Contributions } from '#/integrations/github/contributions'

import { getGitHubActivity, getProfile, registerProfileTool } from './profile'

const { loadContributions } = vi.hoisted(() => ({
  loadContributions: vi.fn<() => Promise<Contributions | null>>(),
}))

vi.mock('#/integrations/github/load-contributions.server', () => ({
  loadContributions,
}))

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

const contributions: Contributions = {
  weeks: [
    [
      { date: '2026-11-30', count: 2, level: 1 },
      { date: '2026-12-01', count: 5, level: 2 },
    ],
  ],
  total: 7,
  recentTotal: 7,
  daysSinceLast: 1,
}

const activity = {
  url: 'https://github.com/Yoann-86',
  available: true,
  total: 7,
  recentTotal: 7,
  daysSinceLast: 1,
  byMonth: [
    { month: '2026-11', count: 2 },
    { month: '2026-12', count: 5 },
  ],
}

const noActivity = { url: 'https://github.com/Yoann-86', available: false }

beforeEach(() => {
  loadContributions.mockReset().mockResolvedValue(null)
})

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

  it('does not read GitHub', () => {
    getProfile()

    expect(loadContributions).not.toHaveBeenCalled()
  })
})

describe('getGitHubActivity', () => {
  it('sums up the contributions by month', async () => {
    loadContributions.mockResolvedValue(contributions)

    expect(await getGitHubActivity()).toEqual(activity)
  })

  it('is unavailable without contributions', async () => {
    expect(await getGitHubActivity()).toEqual(noActivity)
  })
})

describe('registerProfileTool', () => {
  it('describes a read-only tool that reaches GitHub', async () => {
    const { tools } = await (await connectClient()).listTools()

    expect(tools).toEqual([
      expect.objectContaining({
        name: 'get_profile',
        title: 'Profile',
        annotations: expect.objectContaining({
          readOnlyHint: true,
          openWorldHint: true,
        }),
      }),
    ])
  })

  it.each([
    { title: 'with', loaded: contributions, github: activity },
    {
      title: 'with an idle',
      loaded: { weeks: [], total: 0, recentTotal: 0, daysSinceLast: null },
      github: {
        ...activity,
        total: 0,
        recentTotal: 0,
        daysSinceLast: null,
        byMonth: [],
      },
    },
    { title: 'without', loaded: null, github: noActivity },
  ])('answers get_profile $title GitHub activity', async (example) => {
    loadContributions.mockResolvedValue(example.loaded)
    const client = await connectClient()

    const result = await client.callTool({ name: 'get_profile' })

    expect(result.isError).toBeUndefined()
    expect(result.structuredContent).toEqual({
      ...getProfile(),
      github: example.github,
    })
  })
})
