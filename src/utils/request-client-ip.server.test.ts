import { beforeEach, describe, expect, it, vi } from 'vitest'

import { requestClientIp } from './request-client-ip.server'

const { env, headers } = vi.hoisted(() => ({
  env: { TRUST_PROXY_HEADER: undefined as string | undefined },
  headers: new Map([['x-real-ip', '203.0.113.7']]),
}))

vi.mock('#/env', () => ({ env }))
vi.mock('@tanstack/react-start/server', () => ({
  getRequestHeader: (name: string) => headers.get(name),
  getRequestIP: () => '127.0.0.1',
}))

describe('requestClientIp', () => {
  beforeEach(() => {
    env.TRUST_PROXY_HEADER = undefined
  })

  it('uses the socket address of the current request by default', () => {
    expect(requestClientIp()).toBe('127.0.0.1')
  })

  it('reads the header named by TRUST_PROXY_HEADER', () => {
    env.TRUST_PROXY_HEADER = 'x-real-ip'

    expect(requestClientIp()).toBe('203.0.113.7')
  })
})
