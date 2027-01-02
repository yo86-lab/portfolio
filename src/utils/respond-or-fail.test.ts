import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { respondOrFail } from './respond-or-fail'

const url = 'https://portfolio.example.com/'

describe('respondOrFail', () => {
  const report = vi.fn()

  beforeEach(() => {
    report.mockClear()
    vi.spyOn(console, 'error').mockReturnValue()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('returns the response untouched', async () => {
    const response = new Response('ok')

    expect(await respondOrFail(new Request(url), () => response, report)).toBe(
      response,
    )
    expect(report).not.toHaveBeenCalled()
  })

  it('reports and logs the error, and answers with a generic 500', async () => {
    const error = new Error('secret')

    const response = await respondOrFail(
      new Request(url),
      () => Promise.reject(error),
      report,
    )

    expect(response.status).toBe(500)
    expect(response.headers.get('Cache-Control')).toBe('no-store')
    expect(await response.text()).toBe('Internal server error')
    expect(report).toHaveBeenCalledExactlyOnceWith(error)
    expect(console.error).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('does not report a request that the client gave up', async () => {
    const signal = AbortSignal.abort()

    const response = await respondOrFail(
      new Request(url, { signal }),
      () => Promise.reject(new Error('aborted')),
      report,
    )

    expect(response.status).toBe(500)
    expect(report).not.toHaveBeenCalled()
    expect(console.error).not.toHaveBeenCalled()
  })
})
