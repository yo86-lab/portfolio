import { describe, expect, it } from 'vitest'

import { anonymousFailure } from './anonymous-failure'
import { ResendRefusal } from './send-email'

describe('anonymousFailure', () => {
  it.each([
    [
      new ResendRefusal(422, 'invalid camille@example.com'),
      'Resend answered 422',
    ],
    [new TypeError('camille@example.com'), 'TypeError'],
    [new DOMException('camille@example.com', 'TimeoutError'), 'TimeoutError'],
    ['camille@example.com', 'unknown error'],
  ])('keeps only the kind of failure of %s', (error, reason) => {
    const failure = anonymousFailure('Agent', error)

    expect(failure).toEqual(new Error(`Agent email not sent: ${reason}`))
    expect(failure.cause).toBeUndefined()
  })

  it('tells the contact form and the agents apart', () => {
    const error = new ResendRefusal(500, '')

    expect(anonymousFailure('Contact form', error).message).toBe(
      'Contact form email not sent: Resend answered 500',
    )
    expect(anonymousFailure('Agent', error).message).toBe(
      'Agent email not sent: Resend answered 500',
    )
  })
})
