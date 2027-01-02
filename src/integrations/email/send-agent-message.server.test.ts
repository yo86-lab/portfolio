import { afterEach, describe, expect, it, vi } from 'vitest'

import { resendAgentMessageSender } from './send-agent-message.server'

vi.mock('#/env', () => ({ env: { CONTACT_TO: 'owner@example.com' } }))

const message = {
  name: 'Camille Martin',
  email: 'camille@example.com',
  subject: 'Hello',
  message: 'Are you available for a call next week?',
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('resendAgentMessageSender', () => {
  it('sends through Resend and keeps its limits from one sender to the next', async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response('{}'))
    vi.stubGlobal('fetch', fetcher)
    const send = () => resendAgentMessageSender('re_key')(message, 'a')

    for (let sent = 0; sent < 3; sent++) {
      expect(await send()).toEqual({ status: 'sent' })
    }

    expect(await send()).toMatchObject({ status: 'rate_limited' })
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toMatchObject({
      to: ['owner@example.com'],
      reply_to: 'camille@example.com',
    })
  })
})
