import { describe, expect, it } from 'vitest'

import { currentCspNonce, runWithCspNonce } from './csp-nonce.server'

describe('currentCspNonce', () => {
  it('is undefined outside a request', () => {
    expect(currentCspNonce()).toBeUndefined()
  })
})

describe('runWithCspNonce', () => {
  it('keeps the nonce of each concurrent request apart', async () => {
    const readLater = async () => {
      await Promise.resolve()
      return currentCspNonce()
    }

    const nonces = await Promise.all([
      runWithCspNonce('first', readLater),
      runWithCspNonce('second', readLater),
    ])

    expect(nonces).toEqual(['first', 'second'])
  })
})
