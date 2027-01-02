import { readFile } from 'node:fs/promises'

import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { describe, expect, it, vi } from 'vitest'

import { registerResumeResource } from './resume'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

async function connectClient() {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerResumeResource(server)
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

const uri = 'portfolio://resume.pdf'
const mimeType = 'application/pdf'

describe('registerResumeResource', () => {
  it('describes a PDF in French', async () => {
    const { resources } = await (await connectClient()).listResources()

    expect(resources).toEqual([
      {
        uri,
        mimeType,
        name: 'resume-pdf',
        title: 'Resume (PDF)',
        description: expect.stringContaining('in French'),
      },
    ])
  })

  it('returns the bytes of the public file', async () => {
    const client = await connectClient()
    const file = await readFile(
      new URL('../../../../public/resume.pdf', import.meta.url),
    )

    expect(await client.readResource({ uri })).toEqual({
      contents: [{ uri, mimeType, blob: file.toString('base64') }],
    })
  })
})
