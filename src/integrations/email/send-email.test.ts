import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  createLogTransport,
  createResendTransport,
  ResendRefusal,
  resendEndpoint,
  selectEmailTransport,
} from './send-email'
import type { Email } from './send-email'

const email: Email = {
  from: 'Portfolio <contact@yoannauroy.fr>',
  to: 'owner@example.com',
  replyTo: 'visitor@example.com',
  subject: 'Hello',
  text: 'A message',
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('ResendRefusal', () => {
  it('keeps the status apart from the message, which quotes the body', () => {
    const refusal = new ResendRefusal(403, 'domain not verified')

    expect(refusal.status).toBe(403)
    expect(refusal.message).toBe(
      'Resend refused the email (403): domain not verified',
    )
  })
})

describe('createResendTransport', () => {
  it('posts the email to the Resend API with the key', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response('{}'))

    await createResendTransport('re_key', fetcher)(email)

    expect(fetcher).toHaveBeenCalledOnce()
    const [url, init] = fetcher.mock.calls[0]
    expect(url).toBe(resendEndpoint)
    expect(init).toMatchObject({
      method: 'POST',
      headers: {
        Authorization: 'Bearer re_key',
        'Content-Type': 'application/json',
      },
    })
    expect(init?.signal).toBeInstanceOf(AbortSignal)
    expect(JSON.parse(String(init?.body))).toEqual({
      from: email.from,
      to: [email.to],
      reply_to: email.replyTo,
      subject: email.subject,
      text: email.text,
    })
  })

  it('throws with the status and body when Resend refuses the email', async () => {
    const fetcher = vi.fn<typeof fetch>(
      async () => new Response('domain not verified', { status: 403 }),
    )

    await expect(
      createResendTransport('re_key', fetcher)(email),
    ).rejects.toThrow(new ResendRefusal(403, 'domain not verified'))
  })

  it('uses the global fetch by default', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetcher)

    await createResendTransport('re_key')(email)

    expect(fetcher).toHaveBeenCalledOnce()
  })
})

describe('createLogTransport', () => {
  it('logs the recipient and subject without the message', async () => {
    const log = vi.fn()

    await createLogTransport(log)(email)

    expect(log).toHaveBeenCalledWith(
      'Email not sent, RESEND_API_KEY is not set: "Hello" to owner@example.com',
    )
    expect(log.mock.calls[0][0]).not.toContain(email.text)
  })

  it('logs to the console by default', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})

    await createLogTransport()(email)

    expect(info).toHaveBeenCalledOnce()
  })
})

describe('selectEmailTransport', () => {
  it('sends through Resend when an API key is set', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetcher)
    const report = vi.fn()

    await selectEmailTransport({
      apiKey: 're_key',
      isProduction: true,
      report,
    })(email)

    expect(fetcher).toHaveBeenCalledOnce()
    expect(report).not.toHaveBeenCalled()
  })

  it('logs instead of sending without an API key, silently outside production', async () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    const fetcher = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetcher)
    const report = vi.fn()

    await selectEmailTransport({ isProduction: false, report })(email)

    expect(info).toHaveBeenCalledOnce()
    expect(fetcher).not.toHaveBeenCalled()
    expect(report).not.toHaveBeenCalled()
  })

  it('reports the missing API key in production', () => {
    const report = vi.fn()

    selectEmailTransport({ isProduction: true, report })

    expect(report).toHaveBeenCalledWith(
      new Error('RESEND_API_KEY is not set: emails are logged, not sent'),
    )
  })
})
