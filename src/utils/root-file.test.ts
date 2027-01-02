import { describe, expect, it } from 'vitest'

import { rootFileResponse } from './root-file'

const file = {
  path: '/robots.txt',
  contentType: 'text/plain',
  body: 'User-agent: *\n',
} as const

describe('rootFileResponse', () => {
  it('serves the file at its own address', async () => {
    const response = rootFileResponse(
      new Request('https://example.com/robots.txt?from=test'),
      file,
    )

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe(
      'text/plain; charset=utf-8',
    )
    expect(await response.text()).toBe('User-agent: *\n')
  })

  it('redirects a localized address to the only copy of the file', async () => {
    const response = rootFileResponse(
      new Request('https://example.com/fr/robots.txt'),
      file,
    )

    expect(response.status).toBe(301)
    expect(response.headers.get('Location')).toBe('/robots.txt')
    expect(await response.text()).toBe('')
  })
})
