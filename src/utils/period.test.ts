import { describe, expect, it } from 'vitest'

import { formatPeriod } from './period'

describe('formatPeriod', () => {
  it('shows a single month when the project starts and ends in it', () => {
    expect(formatPeriod('2026-07', '2026-07', 'en', 'ongoing')).toBe('Jul 2026')
  })

  it('shows the start and end months', () => {
    expect(formatPeriod('2026-04', '2026-07', 'en', 'ongoing')).toBe(
      'Apr 2026 – Jul 2026',
    )
  })

  it('shows an ongoing project with the given label', () => {
    expect(formatPeriod('2026-11', undefined, 'fr', 'en cours')).toBe(
      'nov. 2026 – en cours',
    )
  })
})
