import { describe, expect, it, vi } from 'vitest'

import { m } from '#/paraglide/messages'
import { overwriteGetLocale } from '#/paraglide/runtime'

import { english } from './english'

describe('english', () => {
  it('asks the message for its English version', () => {
    const text = vi.fn(() => 'Hello')

    expect(english(text)).toBe('Hello')
    expect(text).toHaveBeenCalledWith({}, { locale: 'en' })
  })

  it('ignores the locale of the request', () => {
    overwriteGetLocale(() => 'fr')

    expect(english(m.project_unbusted_role)).toBe(
      m.project_unbusted_role({}, { locale: 'en' }),
    )
    expect(english(m.project_unbusted_role)).not.toBe(m.project_unbusted_role())
  })
})
