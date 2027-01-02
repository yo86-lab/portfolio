import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getApproach,
  getBackground,
  getExperience,
  getSkills,
  registerBackgroundTool,
} from './background'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

async function connectClient() {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerBackgroundTool(server)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

const resumeUrl = 'https://yoannauroy.fr/resume.pdf'

describe('getExperience', () => {
  it('goes from the current degree to the career change', () => {
    const { timeline } = getExperience()

    expect(timeline[0]).toEqual({
      start: 2025,
      end: 'present',
      title: 'Master’s degree, Expert Full-Stack Developer',
      organization: 'Ynov, work-study at Matera',
      description: expect.any(String),
    })
    expect(timeline.at(-1)).toEqual({
      start: 2024,
      title: 'Career change into development',
      description: expect.any(String),
    })
  })

  it('gives the achievements and the next steps', () => {
    const { achievements, nextSteps } = getExperience()

    expect(achievements[0]).toEqual({
      id: 'production',
      title: 'Code in production',
      description: expect.any(String),
    })
    expect(nextSteps).toHaveLength(3)
  })
})

describe('getSkills', () => {
  it('groups the skills by level, with the texts of the site', () => {
    expect(getSkills().map(({ level, title }) => [level, title])).toEqual([
      ['daily', 'Every day'],
      ['comfortable', 'Comfortable'],
      ['learning', 'Learning'],
    ])
    expect(getSkills()[0].description).toBe(
      'What I ship to production every week.',
    )
  })

  it('resolves both plain names and messages', () => {
    expect(getSkills()[2].skills).toEqual(['Go', 'MCP protocol'])
  })
})

describe('getApproach', () => {
  it('gives the principles without their icons', () => {
    expect(getApproach().principles[0]).toEqual({
      id: 'users',
      title: 'Users first',
      description: expect.any(String),
    })
  })

  it('resolves both plain names and messages in the tools of the method', () => {
    expect(getApproach().method[2]).toEqual({
      actor: 'the guardrails',
      title: 'Machines check',
      description: expect.any(String),
      tools: ['ESLint', 'tsc', 'Unit and integration tests', 'pre-commit'],
    })
  })
})

describe('getBackground', () => {
  it('returns the three sections by default', () => {
    expect(getBackground({})).toEqual({
      resumeUrl,
      experience: getExperience(),
      skills: getSkills(),
      approach: getApproach(),
    })
  })

  it.each([
    ['experience', getExperience],
    ['skills', getSkills],
    ['approach', getApproach],
  ] as const)('returns only %s and the resume', (section, expected) => {
    expect(getBackground({ section })).toEqual({
      resumeUrl,
      [section]: expected(),
    })
  })
})

describe('registerBackgroundTool', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it.each([
    [{}, {}],
    [{ section: 'skills' }, { 'background.section': 'skills' }],
  ] as const)(
    'answers get_background with %o and traces the section',
    async (args, attributes) => {
      const client = await connectClient()

      const result = await client.callTool({
        name: 'get_background',
        arguments: args,
      })

      expect(result.isError).toBeUndefined()
      expect(result.structuredContent).toEqual(getBackground(args))
      expect(vi.mocked(Sentry.startSpan).mock.calls[0][0].attributes).toEqual({
        'mcp.tool.name': 'get_background',
        ...attributes,
      })
    },
  )

  it('refuses an unknown section', async () => {
    const client = await connectClient()

    expect(
      await client.callTool({
        name: 'get_background',
        arguments: { section: 'salary' },
      }),
    ).toMatchObject({
      isError: true,
      content: [{ text: expect.stringContaining('Input validation error') }],
    })
  })
})
