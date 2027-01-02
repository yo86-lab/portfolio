import * as Sentry from '@sentry/tanstackstart-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { captureErrorOnce, linkErrorToEvent } from './capture-error'

vi.mock('@sentry/tanstackstart-react', () => ({
  isEnabled: vi.fn(),
  captureException: vi.fn(),
}))

describe('captureErrorOnce', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(Sentry.isEnabled).mockReturnValue(true)
    vi.mocked(Sentry.captureException).mockReturnValue('event-1')
  })

  it('does nothing while Sentry is disabled', () => {
    vi.mocked(Sentry.isEnabled).mockReturnValue(false)

    expect(captureErrorOnce(new Error('boom'))).toBeUndefined()
    expect(Sentry.captureException).not.toHaveBeenCalled()
  })

  it('sends the error to Sentry and returns its event id', () => {
    const error = new Error('boom')

    expect(captureErrorOnce(error)).toBe('event-1')
    expect(Sentry.captureException).toHaveBeenCalledWith(error)
  })

  it('sends each error only once', () => {
    const error = new Error('boom')
    captureErrorOnce(error)
    vi.mocked(Sentry.captureException).mockReturnValue('event-2')

    expect(captureErrorOnce(error)).toBe('event-1')
    expect(Sentry.captureException).toHaveBeenCalledTimes(1)
  })

  it('sends distinct errors separately', () => {
    captureErrorOnce(new Error('first'))
    vi.mocked(Sentry.captureException).mockReturnValue('event-2')

    expect(captureErrorOnce(new Error('second'))).toBe('event-2')
    expect(Sentry.captureException).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['a string', 'boom'],
    ['a function', () => 'boom'],
  ])('sends %s thrown as an error only once', (_, thrown) => {
    captureErrorOnce(thrown)
    vi.mocked(Sentry.captureException).mockReturnValue('event-2')

    expect(captureErrorOnce(thrown)).toBe('event-1')
    expect(Sentry.captureException).toHaveBeenCalledTimes(1)
  })
})

describe('linkErrorToEvent', () => {
  it('reuses the event of an error that was reported elsewhere', () => {
    vi.clearAllMocks()
    vi.mocked(Sentry.isEnabled).mockReturnValue(true)
    const error = new Error('boom')
    linkErrorToEvent(error, 'server-event')

    expect(captureErrorOnce(error)).toBe('server-event')
    expect(Sentry.captureException).not.toHaveBeenCalled()
  })
})
