import { notFound, redirect } from '@tanstack/react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { captureErrorOnce } from './capture-error'
import { captureFailure } from './capture-failure'

vi.mock('./capture-error', () => ({ captureErrorOnce: vi.fn() }))

describe('captureFailure', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns the result', async () => {
    await expect(captureFailure(() => Promise.resolve('ok'))).resolves.toBe(
      'ok',
    )
    expect(captureErrorOnce).not.toHaveBeenCalled()
  })

  it('reports an error, then throws it unchanged', async () => {
    const error = new Error('boom')

    await expect(captureFailure(() => Promise.reject(error))).rejects.toBe(
      error,
    )
    expect(captureErrorOnce).toHaveBeenCalledExactlyOnceWith(error)
  })

  it.each([
    ['a redirect', () => redirect({ to: '/about' })],
    ['a not found', () => notFound()],
  ])('lets %s through without reporting it', async (_, create) => {
    const signal = create()

    await expect(
      captureFailure(async () => {
        await Promise.resolve()
        throw signal
      }),
    ).rejects.toBe(signal)
    expect(captureErrorOnce).not.toHaveBeenCalled()
  })
})
