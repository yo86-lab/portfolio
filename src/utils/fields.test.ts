import { describe, expect, it } from 'vitest'

import { m } from '#/paraglide/messages'
import { overwriteGetLocale } from '#/paraglide/runtime'

import { english, hasDuplicates, message, slug, yearMonth } from './fields'

describe('slug', () => {
  it.each(['unbusted', 'the-tilted-director', 'project-2'])(
    'accepts the kebab-case slug %s',
    (value) => {
      expect(slug.safeParse(value).success).toBe(true)
    },
  )

  it.each(['The-Project', 'my_project', '-project', 'project-', 'a--b', ''])(
    'rejects the slug %j',
    (value) => {
      expect(slug.safeParse(value).success).toBe(false)
    },
  )
})

describe('yearMonth', () => {
  it('accepts a year and a month', () => {
    expect(yearMonth.safeParse('2026-07').success).toBe(true)
  })

  it.each(['2026-13', '2026-00', '2026-7', '2026'])('rejects %s', (value) => {
    expect(yearMonth.safeParse(value).success).toBe(false)
  })
})

describe('hasDuplicates', () => {
  it('finds a repeated value', () => {
    expect(hasDuplicates(['a', 'b', 'a'])).toBe(true)
  })

  it('accepts distinct values', () => {
    expect(hasDuplicates(['a', 'b'])).toBe(false)
  })
})

describe('message', () => {
  it('accepts a message function', () => {
    expect(message.safeParse(() => 'Hello').success).toBe(true)
  })

  it('rejects a plain string', () => {
    expect(message.safeParse('Hello').success).toBe(false)
  })
})

describe('english', () => {
  it('ignores the current locale', () => {
    overwriteGetLocale(() => 'fr')

    expect(english(m.project_unbusted_role)).toBe(
      'Solo, from specs to production',
    )
    expect(m.project_unbusted_role()).not.toBe('Solo, from specs to production')
  })

  it('keeps a plain name as it is', () => {
    expect(english('React')).toBe('React')
  })
})
