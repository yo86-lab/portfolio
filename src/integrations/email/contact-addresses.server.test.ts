import { beforeEach, describe, expect, it, vi } from 'vitest'

import { site } from '#/content/site'

import { contactAddresses } from './contact-addresses.server'
import { defaultContactSender } from './contact-message'

const { env } = vi.hoisted(() => ({
  env: {
    CONTACT_FROM: undefined as string | undefined,
    CONTACT_TO: undefined as string | undefined,
  },
}))

vi.mock('#/env', () => ({ env }))

describe('contactAddresses', () => {
  beforeEach(() => {
    env.CONTACT_FROM = undefined
    env.CONTACT_TO = undefined
  })

  it('writes to the public address of the site by default', () => {
    expect(contactAddresses()).toEqual({
      from: defaultContactSender,
      to: site.email,
    })
  })

  it('uses the addresses of the environment', () => {
    env.CONTACT_FROM = 'Site <site@example.com>'
    env.CONTACT_TO = 'owner@example.com'

    expect(contactAddresses()).toEqual({
      from: 'Site <site@example.com>',
      to: 'owner@example.com',
    })
  })
})
