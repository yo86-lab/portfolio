import { environmentManager } from '@tanstack/react-query'
import { afterEach, describe, expect, it } from 'vitest'

import { getContext } from '#/integrations/tanstack-query/root-provider'

function queryDefaults() {
  return getContext().queryClient.getDefaultOptions().queries
}

describe('getContext', () => {
  afterEach(() => {
    environmentManager.setIsServer(() => true)
  })

  it('creates a new query client on every call', () => {
    expect(getContext().queryClient).not.toBe(getContext().queryClient)
  })

  it('keeps hydrated data fresh instead of refetching it at once', () => {
    expect(queryDefaults()?.staleTime).toBe(60_000)
  })

  it('does not retry failed queries on the server', () => {
    environmentManager.setIsServer(() => true)

    expect(queryDefaults()?.retry).toBe(false)
  })

  it('retries failed queries twice in the browser', () => {
    environmentManager.setIsServer(() => false)

    expect(queryDefaults()?.retry).toBe(2)
  })
})
