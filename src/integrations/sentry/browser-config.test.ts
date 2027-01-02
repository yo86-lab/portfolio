import { describe, expect, it } from 'vitest'

import { readSentryConfig, sentryConfigAttributes } from './browser-config'

const dsn = 'https://key@o0.ingest.sentry.io/0'

describe('sentryConfigAttributes', () => {
  it('gives the page the address and the environment of Sentry', () => {
    expect(sentryConfigAttributes({ dsn, environment: 'staging' })).toEqual({
      'data-sentry-dsn': dsn,
      'data-sentry-environment': 'staging',
    })
  })

  it('adds nothing to the page without a DSN', () => {
    expect(
      sentryConfigAttributes({ dsn: undefined, environment: 'development' }),
    ).toEqual({})
  })
})

describe('readSentryConfig', () => {
  it('reads the values the server wrote in the page', () => {
    expect(
      readSentryConfig({ sentryDsn: dsn, sentryEnvironment: 'staging' }),
    ).toEqual({ dsn, environment: 'staging' })
  })

  it('finds no DSN in a page without one', () => {
    expect(readSentryConfig({}).dsn).toBeUndefined()
  })
})
