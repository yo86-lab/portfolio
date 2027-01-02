import { describe, expect, it, vi } from 'vitest'

import { createRateLimiter } from '#/utils/rate-limit'
import type { RateLimiter } from '#/utils/rate-limit'

import {
  agentClientRateLimit,
  agentEmail,
  agentGlobalRateLimit,
  anonymousFailure,
  createAgentMessageSender,
} from './agent-message'
import type { AgentMessage } from './agent-message'
import { ResendRefusal } from './send-email'
import type { EmailTransport } from './send-email'

const message: AgentMessage = {
  name: 'Camille Martin',
  email: 'camille@example.com',
  subject: 'Your Unbusted project',
  message: 'Hi Yoann,\n\nAre you available for a call next week?',
}

const addresses = {
  from: 'Portfolio <contact@example.com>',
  to: 'owner@example.com',
}

const allow: RateLimiter = () => ({ allowed: true })

function sender({
  transport = vi.fn<EmailTransport>(async () => {}),
  clientRateLimit = vi.fn(allow),
  globalRateLimit = vi.fn(allow),
} = {}) {
  const report = vi.fn()
  return {
    transport,
    clientRateLimit,
    globalRateLimit,
    report,
    send: createAgentMessageSender({
      transport,
      clientRateLimit,
      globalRateLimit,
      report,
      ...addresses,
    }),
  }
}

describe('agent message limits', () => {
  it('allows 3 messages an hour per client and 20 a day in total', () => {
    expect(agentClientRateLimit).toEqual({ limit: 3, windowMs: 3_600_000 })
    expect(agentGlobalRateLimit).toEqual({ limit: 20, windowMs: 86_400_000 })
  })
})

describe('agentEmail', () => {
  it('builds a plain text email signed by the server', () => {
    expect(agentEmail(message, addresses)).toEqual({
      ...addresses,
      replyTo: 'camille@example.com',
      subject: '[Portfolio MCP] Your Unbusted project',
      text: [
        'Hi Yoann,',
        '',
        'Are you available for a call next week?',
        '',
        'Sent by an AI agent through the portfolio MCP server, on behalf of Camille Martin <camille@example.com> (address not verified).',
      ].join('\n'),
    })
  })
})

describe('anonymousFailure', () => {
  it.each([
    [
      new ResendRefusal(422, 'invalid camille@example.com'),
      'Resend answered 422',
    ],
    [new TypeError('camille@example.com'), 'TypeError'],
    [new DOMException('camille@example.com', 'TimeoutError'), 'TimeoutError'],
    ['camille@example.com', 'unknown error'],
  ])('keeps only the kind of failure of %s', (error, reason) => {
    const failure = anonymousFailure(error)

    expect(failure).toEqual(new Error(`Agent email not sent: ${reason}`))
    expect(failure.cause).toBeUndefined()
  })
})

describe('createAgentMessageSender', () => {
  it('sends the email and counts it for the client and in total', async () => {
    const { send, transport, clientRateLimit, globalRateLimit } = sender()

    expect(await send(message, '203.0.113.7')).toEqual({ status: 'sent' })
    expect(transport).toHaveBeenCalledExactlyOnceWith(
      agentEmail(message, addresses),
    )
    expect(clientRateLimit).toHaveBeenCalledExactlyOnceWith('203.0.113.7')
    expect(globalRateLimit).toHaveBeenCalledOnce()
  })

  it('does not count a client over its limit in the total', async () => {
    const globalRateLimit = vi.fn(allow)
    const { send, transport } = sender({
      clientRateLimit: vi.fn(() => ({ allowed: false, retryAfterMs: 1000 })),
      globalRateLimit,
    })

    expect(await send(message, 'a')).toEqual({
      status: 'rate_limited',
      retryAfterMs: 1000,
    })
    expect(globalRateLimit).not.toHaveBeenCalled()
    expect(transport).not.toHaveBeenCalled()
  })

  it('shares the total between all clients', async () => {
    const { send, transport } = sender({
      globalRateLimit: vi.fn(
        createRateLimiter({ limit: 2, windowMs: 5000, now: () => 0 }),
      ),
    })

    await send(message, 'a')
    await send(message, 'b')

    expect(await send(message, 'c')).toEqual({
      status: 'rate_limited',
      retryAfterMs: 5000,
    })
    expect(transport).toHaveBeenCalledTimes(2)
  })

  it('counts a failed sending and reports it without personal data', async () => {
    const { send, report, clientRateLimit, globalRateLimit } = sender({
      transport: vi.fn<EmailTransport>(async () => {
        throw new ResendRefusal(422, JSON.stringify(message))
      }),
    })

    expect(await send(message, 'a')).toEqual({ status: 'failed' })
    expect(report).toHaveBeenCalledExactlyOnceWith(
      new Error('Agent email not sent: Resend answered 422'),
    )
    expect(clientRateLimit).toHaveBeenCalledOnce()
    expect(globalRateLimit).toHaveBeenCalledOnce()
  })
})
