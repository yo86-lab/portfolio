import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js'

import { site } from '#/content/site'
import {
  agentClientRateLimit,
  agentGlobalRateLimit,
  createAgentMessageSender,
} from '#/integrations/email/agent-message'
import { ResendRefusal } from '#/integrations/email/send-email'
import type { EmailTransport } from '#/integrations/email/send-email'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import { createRateLimiter } from '#/utils/rate-limit'

import {
  registerSendEmailTool,
  retryDelay,
  sendEmailResult,
} from './send-email'

const { requestClientIp } = vi.hoisted(() => ({ requestClientIp: vi.fn() }))

vi.mock('#/utils/request-client-ip.server', () => ({ requestClientIp }))

vi.mock('@sentry/tanstackstart-react', () => ({
  startSpan: vi.fn((_options: unknown, callback: () => unknown) => callback()),
}))

vi.mock('#/integrations/sentry/capture-error', () => ({
  captureErrorOnce: vi.fn(),
}))

const validInput = {
  name: 'Camille Martin',
  email: 'camille@example.com',
  subject: 'Your Unbusted project',
  message: 'Are you available for a call next week?',
}

const sent = {
  structuredContent: { sent: true },
  content: [{ type: 'text', text: '{"sent":true}' }],
}

beforeEach(() => {
  vi.clearAllMocks()
  requestClientIp.mockReturnValue('203.0.113.7')
})

async function connectClient(
  transport = vi.fn<EmailTransport>(async () => {}),
) {
  let time = 0
  const now = () => time
  const server = new McpServer({ name: 'test-server', version: '0.0.0' })
  registerSendEmailTool(
    server,
    createAgentMessageSender({
      transport,
      clientRateLimit: createRateLimiter({ ...agentClientRateLimit, now }),
      globalRateLimit: createRateLimiter({ ...agentGlobalRateLimit, now }),
      report: captureErrorOnce,
      from: 'Portfolio <contact@example.com>',
      to: 'owner@example.com',
    }),
  )
  const [clientTransport, serverTransport] =
    InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test-client', version: '0.0.0' })
  await server.connect(serverTransport)
  await client.connect(clientTransport)
  return {
    client,
    transport,
    advance: (ms: number) => {
      time += ms
    },
    send: async (input: Record<string, string> = validInput) =>
      (await client.callTool({
        name: 'send_email',
        arguments: input,
      })) as CallToolResult,
  }
}

const textOf = ({ content }: CallToolResult) =>
  content[0].type === 'text' ? content[0].text : ''

describe('retryDelay', () => {
  it.each([
    [1, '1 minute'],
    [30 * 60_000, '30 minutes'],
    [60 * 60_000, '1 hour'],
    [61 * 60_000, '2 hours'],
    [24 * 60 * 60_000, '24 hours'],
  ])('rounds %i ms up to %s', (ms, delay) => {
    expect(retryDelay(ms)).toBe(delay)
  })
})

describe('sendEmailResult', () => {
  it('confirms a sent email', () => {
    expect(sendEmailResult({ status: 'sent' })).toEqual(sent)
  })

  it.each([
    [{ status: 'rate_limited', retryAfterMs: 60_000 }, 'again in 1 minute'],
    [{ status: 'failed' }, 'service is unavailable'],
  ] as const)('explains $status and gives the address', (result, reason) => {
    const refusal = sendEmailResult(result)

    expect(refusal.isError).toBe(true)
    expect(textOf(refusal)).toContain(reason)
    expect(textOf(refusal)).toContain(site.email)
  })
})

describe('registerSendEmailTool', () => {
  it('describes a tool that writes to the outside world, without a recipient', async () => {
    const { client } = await connectClient()

    const { tools } = await client.listTools()

    expect(tools).toEqual([
      expect.objectContaining({
        name: 'send_email',
        title: 'Send email to Yoann',
        description: expect.stringContaining('show them both first'),
        annotations: {
          readOnlyHint: false,
          destructiveHint: false,
          idempotentHint: false,
          openWorldHint: true,
        },
      }),
    ])
    expect(tools[0].inputSchema).toMatchObject({
      required: ['name', 'email', 'subject', 'message'],
      additionalProperties: false,
    })
  })

  it('sends the trimmed message to the owner only', async () => {
    const { send, transport } = await connectClient()

    const result = await send({
      name: ' Camille Martin ',
      email: ' camille@example.com ',
      subject: ' Your Unbusted project\n',
      message: '\n Are you available for a call next week? ',
    })

    expect(result).toEqual(sent)
    expect(transport).toHaveBeenCalledExactlyOnceWith({
      from: 'Portfolio <contact@example.com>',
      to: 'owner@example.com',
      replyTo: 'camille@example.com',
      subject: '[Portfolio MCP] Your Unbusted project',
      text: expect.stringMatching(
        /^Are you available for a call next week\?\n/,
      ),
    })
  })

  it.each([
    ['an empty name', { name: ' ' }],
    ['a name that is too long', { name: 'x'.repeat(101) }],
    ['a line break in the name', { name: 'Camille\nBcc: a@example.com' }],
    ['an invalid address', { email: 'camille' }],
    ['a line break in the address', { email: 'a@example.com\nb@example.com' }],
    ['an address that is too long', { email: `${'x'.repeat(250)}@a.fr` }],
    ['a subject that is too short', { subject: 'Hi' }],
    ['a subject that is too long', { subject: 'x'.repeat(151) }],
    ['a line break in the subject', { subject: 'Hello\r\nBcc: a@example.com' }],
    ['a control character in the subject', { subject: 'Hello\u0000you' }],
    ['a Unicode line separator in the subject', { subject: 'Hello\u2028you' }],
    ['a message that is too short', { message: 'Hello' }],
    ['a message that is too long', { message: 'x'.repeat(5001) }],
    ['a recipient', { to: 'someone@example.com' }],
  ])('refuses %s without using the quota', async (_, invalid) => {
    const { send, transport } = await connectClient()

    for (let attempt = 0; attempt < 4; attempt++) {
      expect((await send({ ...validInput, ...invalid })).isError).toBe(true)
    }

    expect(transport).not.toHaveBeenCalled()
    expect(await send()).toEqual(sent)
  })

  it('refuses a fourth message within an hour from the same address', async () => {
    const { send, transport, advance } = await connectClient()
    for (let count = 0; count < 3; count++) await send()
    advance(20 * 60_000)

    const refused = await send()

    expect(refused.isError).toBe(true)
    expect(textOf(refused)).toContain('Try again in 40 minutes')
    expect(textOf(refused)).toContain(site.email)
    expect(transport).toHaveBeenCalledTimes(3)

    advance(40 * 60_000)
    expect(await send()).toEqual(sent)
  })

  it('refuses a message after 20 in a day, not counting refused ones', async () => {
    const { send, transport } = await connectClient()
    for (let attempt = 0; attempt < 10; attempt++) await send()
    for (let count = 0; count < 17; count++) {
      requestClientIp.mockReturnValue(`198.51.100.${count}`)
      expect(await send()).toEqual(sent)
    }

    requestClientIp.mockReturnValue('192.0.2.1')
    const refused = await send()

    expect(refused.isError).toBe(true)
    expect(textOf(refused)).toContain('Try again in 24 hours')
    expect(transport).toHaveBeenCalledTimes(20)
  })

  it('explains an outage without internal details', async () => {
    const { send } = await connectClient(
      vi.fn<EmailTransport>(async () => {
        throw new ResendRefusal(403, 'hunter2')
      }),
    )

    const result = await send()

    expect(result.isError).toBe(true)
    expect(textOf(result)).toContain('service is unavailable')
    expect(textOf(result)).toContain(site.email)
    expect(textOf(result)).not.toMatch(/hunter2|403|Resend/)
  })

  it('sends no personal data to Sentry nor to the logs', async () => {
    const logs = (['log', 'info', 'warn', 'error', 'debug'] as const).map(
      (level) => vi.spyOn(console, level).mockImplementation(() => {}),
    )
    const { send } = await connectClient(
      vi.fn<EmailTransport>(async (email) => {
        throw new ResendRefusal(422, JSON.stringify(email))
      }),
    )

    await send()

    expect(vi.mocked(Sentry.startSpan).mock.calls[0][0]).toEqual({
      name: 'MCP tool send_email',
      op: 'mcp.server',
      attributes: { 'mcp.tool.name': 'send_email' },
    })
    const [[reported]] = vi.mocked(captureErrorOnce).mock.calls
    expect(reported).toEqual(
      new Error('Agent email not sent: Resend answered 422'),
    )
    for (const value of Object.values(validInput)) {
      expect((reported as Error).stack).not.toContain(value)
    }
    for (const log of logs) {
      expect(log).not.toHaveBeenCalled()
      log.mockRestore()
    }
  })
})
