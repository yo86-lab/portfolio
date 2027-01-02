import { describe, expect, it } from 'vitest'

import {
  baseSecurityHeaders,
  contentSecurityPolicy,
  createNonce,
  requestSecurityHeaders,
  withHeaders,
} from './security-headers'

const sentryDsn = 'https://key@o123.ingest.de.sentry.io/456'

const directive = (policy: string, name: string) =>
  policy.split('; ').find((entry) => entry.startsWith(`${name} `))

describe('baseSecurityHeaders', () => {
  it('lists the headers that suit every response', () => {
    expect(baseSecurityHeaders).toEqual({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy':
        'accelerometer=(), camera=(), display-capture=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), midi=(), payment=(), usb=()',
      'Cross-Origin-Opener-Policy': 'same-origin',
    })
  })
})

describe('createNonce', () => {
  it('encodes 128 random bits in base64', () => {
    expect(createNonce()).toMatch(/^[A-Za-z0-9+/]{22}==$/)
  })

  it('changes on every call', () => {
    expect(createNonce()).not.toBe(createNonce())
  })
})

describe('contentSecurityPolicy', () => {
  it('only trusts the site and the nonce', () => {
    const policy = contentSecurityPolicy({
      nonce: 'abc',
      sentryDsn: undefined,
    })

    expect(policy.split('; ')).toEqual([
      "default-src 'self'",
      "script-src 'self' 'nonce-abc'",
      "style-src 'self' 'nonce-abc'",
      "style-src-attr 'unsafe-inline'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ])
  })

  it('lets the browser reach the Sentry ingest origin, without the key', () => {
    const policy = contentSecurityPolicy({ nonce: 'abc', sentryDsn })

    expect(directive(policy, 'connect-src')).toBe(
      "connect-src 'self' https://o123.ingest.de.sentry.io",
    )
  })
})

describe('requestSecurityHeaders', () => {
  const options = {
    nonce: 'abc',
    sentryDsn,
    isProduction: false,
    isDevServer: false,
  }
  const policy = contentSecurityPolicy({ nonce: 'abc', sentryDsn })

  it('sends the policy alone outside production', () => {
    expect(requestSecurityHeaders(options)).toEqual({
      'Content-Security-Policy': policy,
    })
  })

  it('adds HSTS for this host only in production', () => {
    expect(requestSecurityHeaders({ ...options, isProduction: true })).toEqual({
      'Content-Security-Policy': policy,
      'Strict-Transport-Security': 'max-age=31536000',
    })
  })

  it('leaves the policy out on the dev server', () => {
    expect(requestSecurityHeaders({ ...options, isDevServer: true })).toEqual(
      {},
    )
  })
})

describe('withHeaders', () => {
  it('keeps the response and adds the headers', async () => {
    const source = new Response('body', {
      status: 404,
      statusText: 'Not Found',
      headers: [
        ['Set-Cookie', 'a=1'],
        ['Set-Cookie', 'b=2'],
      ],
    })

    const response = withHeaders(source, { 'X-Test': 'yes' })

    expect(response.status).toBe(404)
    expect(response.statusText).toBe('Not Found')
    expect(response.headers.getSetCookie()).toEqual(['a=1', 'b=2'])
    expect(response.headers.get('X-Test')).toBe('yes')
    expect(await response.text()).toBe('body')
  })

  it('accepts a redirect, whose headers are immutable', () => {
    const redirect = Response.redirect('https://example.com/', 307)

    const response = withHeaders(redirect, { 'X-Test': 'yes' })

    expect(response.status).toBe(307)
    expect(response.headers.get('Location')).toBe('https://example.com/')
    expect(response.headers.get('X-Test')).toBe('yes')
  })
})
