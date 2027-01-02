import * as Sentry from '@sentry/tanstackstart-react'
import { notFound, redirect } from '@tanstack/react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { captureErrorOnce } from './capture-error'
import { serverErrorAdapter, serverErrorMessage } from './server-error-adapter'

vi.mock('@sentry/tanstackstart-react', () => ({
  isEnabled: vi.fn(),
  captureException: vi.fn(),
}))

describe('serverErrorAdapter', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(Sentry.isEnabled).mockReturnValue(true)
    vi.mocked(Sentry.captureException).mockReturnValue('event-1')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('handles errors only, not redirects nor not found', () => {
    expect(serverErrorAdapter.test(new TypeError('boom'))).toBe(true)
    expect(serverErrorAdapter.test(redirect({ to: '/about' }))).toBe(false)
    expect(serverErrorAdapter.test(notFound())).toBe(false)
  })

  it('sends nothing but the Sentry reference to the client', () => {
    const error = new Error('secret')

    expect(serverErrorAdapter.toSerializable(error)).toEqual({
      eventId: 'event-1',
    })
    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('logs the error while Sentry is disabled', () => {
    vi.mocked(Sentry.isEnabled).mockReturnValue(false)
    const log = vi.spyOn(console, 'error').mockReturnValue()
    const error = new Error('secret')

    expect(serverErrorAdapter.toSerializable(error)).toEqual({
      eventId: undefined,
    })
    expect(log).toHaveBeenCalledExactlyOnceWith(error)
  })

  it('gives the client a generic error that keeps the server reference', () => {
    const error = serverErrorAdapter.fromSerializable({ eventId: 'event-1' })

    expect(error.message).toBe(serverErrorMessage)
    expect(captureErrorOnce(error)).toBe('event-1')
    expect(Sentry.captureException).not.toHaveBeenCalled()
  })

  it('lets the client report the generic error when the server could not', () => {
    const error = serverErrorAdapter.fromSerializable({ eventId: undefined })

    expect(captureErrorOnce(error)).toBe('event-1')
    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(error)
  })
})
