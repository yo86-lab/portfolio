import { describe, expect, it } from 'vitest'

import { formatDaysAgo } from './relative-time'

describe('formatDaysAgo', () => {
  it('says today and yesterday in words', () => {
    expect(formatDaysAgo(0, 'en')).toBe('today')
    expect(formatDaysAgo(1, 'fr')).toBe('hier')
  })

  it('counts the days in the locale', () => {
    expect(formatDaysAgo(3, 'fr')).toBe('il y a 3 jours')
    expect(formatDaysAgo(3, 'es')).toBe('hace 3 días')
  })
})
