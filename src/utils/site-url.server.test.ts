import { beforeEach, describe, expect, it, vi } from 'vitest'

import { serverUrl } from './site-url.server'

const { env } = vi.hoisted(() => ({
  env: { SERVER_URL: undefined as string | undefined },
}))

vi.mock('#/env', () => ({ env }))

describe('serverUrl', () => {
  beforeEach(() => {
    env.SERVER_URL = undefined
  })

  it('falls back to the default address of the site', () => {
    expect(serverUrl('/about')).toBe('https://yoannauroy.fr/about')
  })

  it('uses SERVER_URL when it is set', () => {
    env.SERVER_URL = 'https://preview.example.com/'

    expect(serverUrl('/projects/unbusted')).toBe(
      'https://preview.example.com/projects/unbusted',
    )
  })
})
