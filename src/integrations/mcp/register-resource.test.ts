import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { ErrorCode } from '@modelcontextprotocol/sdk/types.js'
import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { captureErrorOnce } from '#/integrations/sentry/capture-error'

import { registerResource, resourceFailureMessage } from './register-resource'

import type { ReadResourceResult } from '@modelcontextprotocol/sdk/types.js'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

vi.mock('#/integrations/sentry/capture-error', () => ({
  captureErrorOnce: vi.fn(),
}))

const uri = 'test://greeting'
const greeting: ReadResourceResult = { contents: [{ uri, text: 'Hi' }] }

async function connectClient(
  read: () => ReadResourceResult | Promise<ReadResourceResult>,
) {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerResource(server, {
    name: 'greeting',
    uri,
    title: 'Greeting',
    description: 'Greets someone.',
    mimeType: 'text/plain',
    read,
  })
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

describe('registerResource', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('describes the resource to the client', async () => {
    const client = await connectClient(() => greeting)

    expect((await client.listResources()).resources).toEqual([
      {
        uri,
        name: 'greeting',
        title: 'Greeting',
        description: 'Greets someone.',
        mimeType: 'text/plain',
      },
    ])
  })

  it('returns the content and traces the read', async () => {
    const client = await connectClient(() => greeting)

    expect(await client.readResource({ uri })).toEqual(greeting)
    expect(vi.mocked(Sentry.startSpan).mock.calls[0][0]).toEqual({
      name: 'MCP resource greeting',
      op: 'mcp.server',
      attributes: { 'mcp.resource.uri': uri },
    })
    expect(captureErrorOnce).not.toHaveBeenCalled()
  })

  const failure = new Error("ENOENT: no such file, open '/srv/secret.pdf'")

  it.each([
    [
      'throws',
      () => {
        throw failure
      },
    ],
    ['rejects', () => Promise.reject(failure)],
  ])(
    'reports a read that %s, hides its details and tries again next time',
    async (_, fail) => {
      const read = vi.fn<
        () => ReadResourceResult | Promise<ReadResourceResult>
      >(() => greeting)
      read.mockImplementationOnce(fail)
      const client = await connectClient(read)

      const error = await client
        .readResource({ uri })
        .catch((reason: unknown) => reason)

      expect(error).toMatchObject({
        code: ErrorCode.InternalError,
        message: expect.stringContaining(resourceFailureMessage),
      })
      expect(String(error)).not.toContain('/srv')
      expect(captureErrorOnce).toHaveBeenCalledExactlyOnceWith(failure)
      expect(await client.readResource({ uri })).toEqual(greeting)
    },
  )
})
