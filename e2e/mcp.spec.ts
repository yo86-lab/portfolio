import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { expect, test as base } from '@playwright/test'
import { readFile } from 'node:fs/promises'

import type { FetchLike } from '@modelcontextprotocol/sdk/shared/transport.js'

type Contract = { tools: { name: string }[]; resources: unknown[] }

type Connect = (options?: { fetch?: FetchLike }) => Promise<Client>

const contractFile = new URL(
  '../src/integrations/mcp/contract.json',
  import.meta.url,
)

const test = base.extend<{ connect: Connect }>({
  connect: async ({ baseURL }, provide) => {
    const clients: Client[] = []
    await provide(async (options) => {
      const client = new Client({ name: 'e2e', version: '0.0.0' })
      clients.push(client)
      await client.connect(
        new StreamableHTTPClientTransport(new URL('/mcp', baseURL), options),
      )
      return client
    })
    await Promise.all(clients.map((client) => client.close()))
  },
})

async function callTool(
  client: Client,
  name: string,
  args: Record<string, string> = {},
) {
  const result = await client.callTool({ name, arguments: args })
  expect(result.isError).toBeUndefined()
  expect(result.content).toEqual([
    { type: 'text', text: JSON.stringify(result.structuredContent) },
  ])
  return result.structuredContent
}

const fetchWithoutContactEmail: FetchLike = async (url, init) => {
  const response = await fetch(url, init)
  if (!String(init?.body).includes('"tools/call"')) return response
  const message = await response.json()
  delete message.result.structuredContent.email
  return Response.json(message)
}

test('an MCP client discovers the server and uses every tool', async ({
  connect,
  request,
}) => {
  const client = await connect()

  await test.step('reads the reviewed contract, without send_email', async () => {
    const contract: Contract = JSON.parse(await readFile(contractFile, 'utf8'))

    expect(client.getServerVersion()?.name).toBe('portfolio')
    expect(client.getInstructions()).toContain('public and read-only')
    expect((await client.listTools()).tools).toEqual(
      contract.tools.filter(({ name }) => name !== 'send_email'),
    )
    expect((await client.listResources()).resources).toEqual(contract.resources)
  })

  await test.step('get_profile introduces the owner of the site', async () => {
    expect(await callTool(client, 'get_profile')).toMatchObject({
      name: 'Yoann Auroy',
      github: { available: false },
    })
  })

  await test.step('list_projects leads to a case study and its screenshots', async () => {
    expect(
      await callTool(client, 'list_projects', { technology: 'go' }),
    ).toMatchObject({
      projects: expect.arrayContaining([
        expect.objectContaining({ slug: 'unbusted' }),
      ]),
    })

    const project = await callTool(client, 'get_project', { slug: 'unbusted' })
    const { screenshots } = project as { screenshots: { url: string }[] }
    expect(screenshots.length).toBeGreaterThan(0)
    for (const { url } of screenshots) {
      const screenshot = await request.get(new URL(url).pathname)
      expect(screenshot.status()).toBe(200)
      expect(screenshot.headers()['content-type']).toBe('image/webp')
    }
  })

  await test.step('get_background links to the résumé', async () => {
    const background = await callTool(client, 'get_background')
    const { resumeUrl } = background as { resumeUrl: string }
    expect(new URL(resumeUrl).pathname).toBe('/resume.pdf')
  })

  await test.step('get_contact gives the public links', async () => {
    expect(await callTool(client, 'get_contact')).toMatchObject({
      email: expect.stringContaining('@'),
    })
  })

  await test.step('an unknown project is a readable tool error', async () => {
    const result = await client.callTool({
      name: 'get_project',
      arguments: { slug: 'unknown-project' },
    })
    expect(result.isError).toBe(true)
    expect(JSON.stringify(result.content)).toContain('unbusted')
  })
})

test('the MCP client refuses a result that breaks the advertised schema', async ({
  connect,
}) => {
  const client = await connect({ fetch: fetchWithoutContactEmail })
  await client.listTools()

  await expect(client.callTool({ name: 'get_contact' })).rejects.toThrow(
    /does not match the tool's output schema.*email/,
  )
})

test('the MCP resume resource is the file served on /resume.pdf', async ({
  connect,
  request,
}) => {
  const client = await connect()

  const { contents } = await client.readResource({
    uri: 'portfolio://resume.pdf',
  })

  const served = await request.get('/resume.pdf')
  expect(served.status()).toBe(200)
  expect(served.headers()['content-type']).toBe('application/pdf')
  expect(contents).toEqual([
    {
      uri: 'portfolio://resume.pdf',
      mimeType: 'application/pdf',
      blob: (await served.body()).toString('base64'),
    },
  ])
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
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    data: 'x'.repeat(64 * 1024 + 1),
  })

  expect(response.status()).toBe(413)
  expect(await response.json()).toMatchObject({ jsonrpc: '2.0', id: null })
})
