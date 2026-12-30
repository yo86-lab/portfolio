import { describe, expect, it, vi } from 'vitest'

import { clientIp, unknownClientIp } from './client-ip'

const headers =
  (values: Record<string, string>) =>
  (name: string): string | undefined =>
    values[name]

describe('clientIp', () => {
  it('ignores proxy headers unless a trusted header is configured', () => {
    const readHeader = vi.fn(headers({ 'x-forwarded-for': '6.6.6.6' }))

    expect(clientIp({ readHeader, socketIp: '10.0.0.1' })).toBe('10.0.0.1')
    expect(readHeader).not.toHaveBeenCalled()
  })

  it('reads the trusted header', () => {
    expect(
      clientIp({
        trustedHeader: 'x-real-ip',
        readHeader: headers({ 'x-real-ip': '203.0.113.7' }),
        socketIp: '127.0.0.1',
      }),
    ).toBe('203.0.113.7')
  })

  it('keeps the last address of a forwarded list, the one the proxy added', () => {
    expect(
      clientIp({
        trustedHeader: 'x-forwarded-for',
        readHeader: headers({ 'x-forwarded-for': '6.6.6.6, 203.0.113.7 ' }),
        socketIp: '127.0.0.1',
      }),
    ).toBe('203.0.113.7')
  })

  it('falls back to the socket address when the trusted header is missing or empty', () => {
    expect(
      clientIp({
        trustedHeader: 'x-real-ip',
        readHeader: headers({}),
        socketIp: '127.0.0.1',
      }),
    ).toBe('127.0.0.1')
    expect(
      clientIp({
        trustedHeader: 'x-forwarded-for',
        readHeader: headers({ 'x-forwarded-for': ' , ' }),
        socketIp: '127.0.0.1',
      }),
    ).toBe('127.0.0.1')
  })

  it('returns a shared key when no address is known', () => {
    expect(clientIp({ readHeader: headers({}) })).toBe(unknownClientIp)
  })
})
