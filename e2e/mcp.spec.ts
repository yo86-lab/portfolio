import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'

const headers = {
  Accept: 'application/json, text/event-stream',
  'Content-Type': 'application/json',
}

async function callTool(
  request: APIRequestContext,
  name: string,
  args: Record<string, string>,
) {
  const response = await request.post('/mcp', {
    headers,
    data: {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    },
  })
  expect(response.status()).toBe(200)
  const { result } = await response.json()
  expect(result.isError).toBeUndefined()
  expect(JSON.parse(result.content[0].text)).toEqual(result.structuredContent)
  return result.structuredContent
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
    result: {
      tools: expect.arrayContaining([
        expect.objectContaining({ name: 'list_projects' }),
        expect.objectContaining({ name: 'get_project' }),
      ]),
    },
  })
})

test('the MCP endpoint does not offer to send emails without an API key', async ({
  request,
}) => {
  const response = await request.post('/mcp', {
    headers,
    data: { jsonrpc: '2.0', id: 1, method: 'tools/list' },
  })

  expect(response.status()).toBe(200)
  const { tools } = (await response.json()).result
  const names = tools.map(({ name }: { name: string }) => name)
  expect(names).toContain('get_contact')
  expect(names).not.toContain('send_email')
})

test('the MCP project tools lead to a case study and its screenshots', async ({
  request,
}) => {
  const { projects } = await callTool(request, 'list_projects', {
    technology: 'go',
  })
  expect(projects.map(({ slug }: { slug: string }) => slug)).toContain(
    'unbusted',
  )

  const project = await callTool(request, 'get_project', { slug: 'unbusted' })
  expect(project.title).toBe('Unbusted')
  expect(project.screenshots.length).toBeGreaterThan(0)

  for (const { url } of project.screenshots) {
    const screenshot = await request.get(new URL(url).pathname)
    expect(screenshot.status()).toBe(200)
    expect(screenshot.headers()['content-type']).toBe('image/webp')
  }
})

test('the MCP profile tool introduces the owner of the site', async ({
  request,
}) => {
  const profile = await callTool(request, 'get_profile', {})

  expect(profile.name).toBe('Yoann Auroy')
  expect(profile.headline).toBe('Full-stack developer')
  expect(profile.github).toEqual({
    url: 'https://github.com/Yoann-86',
    available: false,
  })
  const page = await request.get(new URL(profile.url).pathname)
  expect(page.status()).toBe(200)
})

test('the MCP contact tool gives the public links', async ({ request }) => {
  const contact = await callTool(request, 'get_contact', {})

  expect(contact.email).toContain('@')
  expect(contact.github).toMatch(/^https:\/\/github\.com\//)
})

test('the MCP background tool links to the résumé in PDF', async ({
  request,
}) => {
  const background = await callTool(request, 'get_background', {})
  expect(background).toHaveProperty('experience')
  expect(background).toHaveProperty('skills')
  expect(background).toHaveProperty('approach')

  const resume = await request.get(new URL(background.resumeUrl).pathname)
  expect(resume.status()).toBe(200)
  expect(resume.headers()['content-type']).toBe('application/pdf')

  const skillsOnly = await callTool(request, 'get_background', {
    section: 'skills',
  })
  expect(Object.keys(skillsOnly).sort()).toEqual(['resumeUrl', 'skills'])
})

test('the MCP resume resource is the file served on /resume.pdf', async ({
  request,
}) => {
  const list = await request.post('/mcp', {
    headers,
    data: { jsonrpc: '2.0', id: 1, method: 'resources/list' },
  })
  expect(list.status()).toBe(200)
  const { resources } = (await list.json()).result
  expect(resources).toEqual([
    expect.objectContaining({
      uri: 'portfolio://resume.pdf',
      name: 'resume-pdf',
      mimeType: 'application/pdf',
    }),
  ])

  const read = await request.post('/mcp', {
    headers,
    data: {
      jsonrpc: '2.0',
      id: 2,
      method: 'resources/read',
      params: { uri: resources[0].uri },
    },
  })
  expect(read.status()).toBe(200)
  const { contents } = (await read.json()).result
  expect(contents).toHaveLength(1)
  expect(contents[0].mimeType).toBe('application/pdf')

  const served = await request.get('/resume.pdf')
  expect(served.status()).toBe(200)
  const servedBytes = await served.body()
  expect(Buffer.from(contents[0].blob, 'base64').equals(servedBytes)).toBe(true)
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
    headers,
    data: 'x'.repeat(64 * 1024 + 1),
  })

  expect(response.status()).toBe(413)
  expect(await response.json()).toMatchObject({ jsonrpc: '2.0', id: null })
})
