import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from '#/utils/zod'

import { captureErrorOnce } from '#/integrations/sentry/capture-error'

import {
  jsonResult,
  readOnly,
  registerTool,
  toolFailureMessage,
} from './register-tool'

import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

vi.mock('#/integrations/sentry/capture-error', () => ({
  captureErrorOnce: vi.fn(),
}))

const failure = {
  isError: true,
  content: [{ type: 'text', text: toolFailureMessage }],
}

async function connectClient(
  handler: () => CallToolResult | Promise<CallToolResult>,
) {
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerTool(server, {
    name: 'greet',
    title: 'Greeting',
    description: 'Greets someone.',
    annotations: readOnly,
    inputSchema: z.strictObject({ slug: z.string(), note: z.string() }),
    outputSchema: z.strictObject({ greeting: z.string() }),
    spanAttributes: ({ slug }) => ({ 'greet.slug': slug }),
    handler,
  })
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return client
}

const call = {
  name: 'greet',
  arguments: { slug: 'jane', note: 'private note' },
}

describe('jsonResult', () => {
  it('returns the same object as structured content and as JSON text', () => {
    const data = { total: 1, names: ['Jane'] }

    expect(jsonResult(data)).toEqual({
      structuredContent: data,
      content: [{ type: 'text', text: '{"total":1,"names":["Jane"]}' }],
    })
  })
})

describe('registerTool', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('describes the tool to the client', async () => {
    const client = await connectClient(() => jsonResult({ greeting: 'Hi' }))

    const { tools } = await client.listTools()

    expect(tools).toEqual([
      expect.objectContaining({
        name: 'greet',
        title: 'Greeting',
        description: 'Greets someone.',
        annotations: {
          readOnlyHint: true,
          destructiveHint: false,
          idempotentHint: true,
          openWorldHint: false,
        },
        outputSchema: expect.objectContaining({ required: ['greeting'] }),
      }),
    ])
  })

  it('returns the result of the handler', async () => {
    const client = await connectClient(() => jsonResult({ greeting: 'Hi' }))

    expect(await client.callTool(call)).toEqual(jsonResult({ greeting: 'Hi' }))
    expect(captureErrorOnce).not.toHaveBeenCalled()
  })

  it('traces the tool name and the chosen attributes, not the other arguments', async () => {
    const client = await connectClient(() => jsonResult({ greeting: 'Hi' }))

    await client.callTool(call)

    expect(vi.mocked(Sentry.startSpan).mock.calls[0][0]).toEqual({
      name: 'MCP tool greet',
      op: 'mcp.server',
      attributes: { 'mcp.tool.name': 'greet', 'greet.slug': 'jane' },
    })
  })

  it.each([
    [
      'throws',
      () => {
        throw new Error('database password is hunter2')
      },
    ],
    [
      'rejects',
      () => Promise.reject(new Error('database password is hunter2')),
    ],
  ])(
    'reports a handler that %s and hides the details of the error',
    async (_, handler) => {
      const client = await connectClient(handler)

      const result = await client.callTool(call)

      expect(result).toEqual(failure)
      expect(JSON.stringify(result)).not.toContain('hunter2')
      expect(captureErrorOnce).toHaveBeenCalledExactlyOnceWith(
        new Error('database password is hunter2'),
      )
    },
  )

  it('reports a result that does not match the output schema', async () => {
    const client = await connectClient(() => jsonResult({ secret: 'hunter2' }))

    expect(await client.callTool(call)).toEqual(failure)
    expect(captureErrorOnce).toHaveBeenCalledExactlyOnceWith(
      expect.any(z.ZodError),
    )
  })

  it('keeps an error result written by the handler', async () => {
    const refusal: CallToolResult = {
      isError: true,
      content: [{ type: 'text', text: 'Limit reached' }],
    }
    const client = await connectClient(() => refusal)

    expect(await client.callTool(call)).toEqual(refusal)
    expect(captureErrorOnce).not.toHaveBeenCalled()
  })
})
