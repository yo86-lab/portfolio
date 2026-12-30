import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { projects, projectSchema } from '#/content/projects'

import { getProject, listProjects, registerProjectTools } from './projects'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

async function connectClient() {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerProjectTools(server)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

function slugs(filters: Parameters<typeof listProjects>[0]) {
  return listProjects(filters).projects.map(({ slug }) => slug)
}

function expectedSlugs(
  matches: (project: (typeof projects)[number]) => boolean,
) {
  return projects.filter(matches).map(({ slug }) => slug)
}

describe('listProjects', () => {
  it('lists every project in the order of the site', () => {
    const result = listProjects({})

    expect(result.total).toBe(projects.length)
    expect(result.projects.map(({ slug }) => slug)).toEqual(
      projects.map(({ slug }) => slug),
    )
    expect(result).not.toHaveProperty('technologies')
  })

  it('summarizes a project in English with an absolute link', () => {
    expect(listProjects({ technology: 'Astro' }).projects[0]).toEqual({
      slug: 'secretoprivado',
      title: 'Secretoprivado',
      kind: 'client',
      status: 'live',
      start: '2026-07',
      end: '2026-07',
      summary: projects[1].summary({}, { locale: 'en' }),
      role: projects[1].role({}, { locale: 'en' }),
      stack: ['Astro', 'Google Sheets'],
      featured: 'secondary',
      url: 'https://yoannauroy.fr/projects/secretoprivado',
      links: {
        repository: 'https://github.com/secretoprivado/wines_catalog',
        website: 'https://secretoprivado.github.io/wines_catalog/',
      },
    })
  })

  it('filters by kind', () => {
    expect(slugs({ kind: 'client' })).toEqual(
      expectedSlugs(({ kind }) => kind === 'client'),
    )
  })

  it('filters by status', () => {
    expect(slugs({ status: 'live' })).toEqual(
      expectedSlugs(({ status }) => status === 'live'),
    )
  })

  it('filters by technology whatever its case', () => {
    expect(slugs({ technology: 'rEACT' })).toEqual(
      expectedSlugs(({ stack }) => stack.includes('React')),
    )
  })

  it('combines the filters', () => {
    expect(slugs({ technology: 'React', status: 'in-development' })).toEqual(
      expectedSlugs(
        ({ stack, status }) =>
          stack.includes('React') && status === 'in-development',
      ),
    )
  })

  it('gives every technology once when no project matches', () => {
    const { technologies, ...result } = listProjects({ technology: 'COBOL' })

    expect(result).toEqual({ total: 0, projects: [] })
    expect(technologies).toEqual(
      [...new Set(projects.flatMap(({ stack }) => stack))].sort(),
    )
  })
})

describe('getProject', () => {
  it('adds the case study to the fields of the list', () => {
    const project = getProject('unbusted')

    expect(project).toMatchObject(
      listProjects({}).projects.find(({ slug }) => slug === 'unbusted') ?? {},
    )
    expect(project.context).toHaveLength(2)
    expect(project.choices[0]).toEqual({
      name: 'Go · Huma',
      reason: projects[0].choices[0].reason({}, { locale: 'en' }),
    })
    expect(project.next).toHaveLength(2)
  })

  it('leaves out the icons and the alternative texts', () => {
    const { features, screenshots } = getProject('unbusted')

    for (const feature of features) {
      expect(Object.keys(feature)).toEqual(['title', 'description'])
    }
    for (const screenshot of screenshots) {
      expect(Object.keys(screenshot)).toEqual(['url', 'caption'])
    }
  })

  it('links to each screenshot with an absolute URL', () => {
    const { screenshots } = getProject('unbusted')

    expect(screenshots).toHaveLength(4)
    for (const { url } of screenshots) {
      expect(url).toMatch(/^https:\/\/yoannauroy\.fr\/[^/].*\.webp$/)
    }
  })

  it('returns no screenshots for a project without any', () => {
    const { screenshots } = projects[0]
    projects[0].screenshots = undefined

    try {
      expect(getProject(projects[0].slug).screenshots).toEqual([])
    } finally {
      projects[0].screenshots = screenshots
    }
  })

  it('throws on an unknown slug', () => {
    expect(() => getProject('nowhere')).toThrow('Unknown project: nowhere')
  })
})

describe('registerProjectTools', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('offers the values of the content as enums', async () => {
    const { tools } = await (await connectClient()).listTools()
    const inputs = Object.fromEntries(
      tools.map(({ name, inputSchema }) => [name, inputSchema.properties]),
    )

    expect(inputs.list_projects).toMatchObject({
      kind: { enum: projectSchema.shape.kind.options },
      status: { enum: projectSchema.shape.status.options },
    })
    expect(inputs.get_project).toMatchObject({
      slug: { enum: projects.map(({ slug }) => slug) },
    })
  })

  it('answers list_projects without tracing the technology', async () => {
    const client = await connectClient()

    const result = await client.callTool({
      name: 'list_projects',
      arguments: { technology: ' react ' },
    })

    expect(result.structuredContent).toEqual(
      listProjects({ technology: 'react' }),
    )
    expect(result.content).toEqual([
      { type: 'text', text: JSON.stringify(result.structuredContent) },
    ])
    expect(vi.mocked(Sentry.startSpan).mock.calls[0][0].attributes).toEqual({
      'mcp.tool.name': 'list_projects',
    })
  })

  it.each(projects.map(({ slug }) => slug))(
    'answers get_project for %s',
    async (slug) => {
      const client = await connectClient()

      const result = await client.callTool({
        name: 'get_project',
        arguments: { slug },
      })

      expect(result.isError).toBeUndefined()
      expect(result.structuredContent).toEqual(getProject(slug))
      expect(vi.mocked(Sentry.startSpan).mock.calls[0][0].attributes).toEqual({
        'mcp.tool.name': 'get_project',
        'project.slug': slug,
      })
    },
  )

  it.each([
    ['get_project', { slug: 'nowhere' }],
    ['list_projects', { kind: 'nothing' }],
    ['list_projects', { technology: ' ' }],
    ['list_projects', { technology: 'x'.repeat(41) }],
  ])('refuses invalid arguments of %s: %o', async (name, args) => {
    const client = await connectClient()

    expect(await client.callTool({ name, arguments: args })).toMatchObject({
      isError: true,
      content: [{ text: expect.stringContaining('Input validation error') }],
    })
    expect(Sentry.startSpan).not.toHaveBeenCalled()
  })
})
