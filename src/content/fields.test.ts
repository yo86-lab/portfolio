import { describe, expect, it } from 'vitest'

import {
  hasDuplicates,
  httpsUrl,
  paragraphs,
  slug,
  text,
  year,
  yearMonth,
} from './fields'

describe('text', () => {
  it('accepts a non-blank string and trims it', () => {
    expect(text.parse('  Hello ')).toBe('Hello')
  })

  it('rejects a blank string', () => {
    expect(text.safeParse('   ').success).toBe(false)
  })
})

describe('paragraphs', () => {
  it('accepts at least one paragraph', () => {
    expect(paragraphs.safeParse(['One']).success).toBe(true)
  })

  it('rejects an empty list', () => {
    expect(paragraphs.safeParse([]).success).toBe(false)
  })
})

describe('httpsUrl', () => {
  it('accepts an https link', () => {
    expect(httpsUrl.safeParse('https://example.com').success).toBe(true)
  })

  it('rejects an http link', () => {
    expect(httpsUrl.safeParse('http://example.com').success).toBe(false)
  })
})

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

describe('year', () => {
  it('accepts a four-digit year', () => {
    expect(year.safeParse(2024).success).toBe(true)
  })

  it('rejects a year that is not an integer', () => {
    expect(year.safeParse(2024.5).success).toBe(false)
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
