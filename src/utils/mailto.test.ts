import { describe, expect, it } from 'vitest'

import { mailtoHref } from './mailto'

describe('mailtoHref', () => {
  it('returns a bare mailto link without fields', () => {
    expect(mailtoHref('me@example.com')).toBe('mailto:me@example.com')
  })

  it('skips empty fields', () => {
    expect(mailtoHref('me@example.com', { subject: '', body: undefined })).toBe(
      'mailto:me@example.com',
    )
  })

  it('encodes the subject', () => {
    expect(
      mailtoHref('me@example.com', { subject: 'Erreur sur /fr?x=1&y' }),
    ).toBe('mailto:me@example.com?subject=Erreur%20sur%20%2Ffr%3Fx%3D1%26y')
  })

  it('encodes the body with CRLF line breaks', () => {
    expect(
      mailtoHref('me@example.com', { subject: 'Hi', body: 'a\nb\r\nc' }),
    ).toBe('mailto:me@example.com?subject=Hi&body=a%0D%0Ab%0D%0Ac')
  })
})
