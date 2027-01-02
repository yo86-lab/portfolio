import { describe, expect, it, vi } from 'vitest'

import {
  contactEmail,
  contactRateLimit,
  createMessageSender,
  defaultContactSender,
  sendMessageStatuses,
} from './contact-message'
import type { ContactFormOutput } from '#/utils/contact-form'
import type { EmailTransport } from '#/integrations/email/send-email'
import type { RateLimiter } from '#/utils/rate-limit'

const input: ContactFormOutput = {
  name: 'Camille Martin',
  email: 'camille@example.com',
  subject: 'project',
  message: 'Hello Yoann, shall we talk about your project?',
  website: '',
}

const addresses = { from: defaultContactSender, to: 'owner@example.com' }

const allow: RateLimiter = () => ({ allowed: true })
const refuse: RateLimiter = () => ({ allowed: false, retryAfterMs: 1000 })

function sender({
  transport = vi.fn<EmailTransport>(async () => {}),
  rateLimit = vi.fn(allow),
  report = vi.fn(),
} = {}) {
  return {
    transport,
    rateLimit,
    report,
    send: createMessageSender({ transport, rateLimit, report, ...addresses }),
  }
}

describe('contact settings', () => {
  it('lists the statuses and the rate limit', () => {
    expect(sendMessageStatuses).toEqual(['sent', 'rate_limited', 'failed'])
    expect(contactRateLimit).toEqual({ limit: 5, windowMs: 900_000 })
  })
})

describe('contactEmail', () => {
  it('builds an email the owner can reply to', () => {
    expect(contactEmail(input, addresses)).toEqual({
      from: 'Portfolio <contact@yoannauroy.fr>',
      to: 'owner@example.com',
      replyTo: 'camille@example.com',
      subject: '[Portfolio] Projet · Camille Martin',
      text: [
        'Nom : Camille Martin',
        'E-mail : camille@example.com',
        'Sujet : Projet',
        '',
        'Hello Yoann, shall we talk about your project?',
      ].join('\n'),
    })
  })

  it.each([
    ['job', 'Offre d’emploi'],
    ['question', 'Question'],
    ['other', 'Autre'],
  ] as const)('labels the %s subject', (subject, label) => {
    expect(contactEmail({ ...input, subject }, addresses).subject).toBe(
      `[Portfolio] ${label} · Camille Martin`,
    )
  })
})

describe('createMessageSender', () => {
  it('sends the email and reports success', async () => {
    const { send, transport, rateLimit } = sender()

    await expect(send(input, '203.0.113.7')).resolves.toEqual({
      status: 'sent',
    })
    expect(rateLimit).toHaveBeenCalledWith('203.0.113.7')
    expect(transport).toHaveBeenCalledWith(contactEmail(input, addresses))
  })

  it('pretends to send spam without counting or sending it', async () => {
    const { send, transport, rateLimit } = sender()

    await expect(
      send({ ...input, website: 'https://spam.example' }, '203.0.113.7'),
    ).resolves.toEqual({ status: 'sent' })
    expect(rateLimit).not.toHaveBeenCalled()
    expect(transport).not.toHaveBeenCalled()
  })

  it('refuses without sending when the client is over the limit', async () => {
    const { send, transport } = sender({ rateLimit: vi.fn(refuse) })

    await expect(send(input, '203.0.113.7')).resolves.toEqual({
      status: 'rate_limited',
    })
    expect(transport).not.toHaveBeenCalled()
  })

  it('reports a sending error and returns only a generic failure', async () => {
    const error = new Error('Resend refused the email (403): secret details')
    const { send, report } = sender({
      transport: vi.fn<EmailTransport>(async () => {
        throw error
      }),
    })

    const result = await send(input, '203.0.113.7')

    expect(result).toEqual({ status: 'failed' })
    expect(JSON.stringify(result)).not.toContain('secret')
    expect(report).toHaveBeenCalledWith(error)
  })
})
