import { Users } from 'lucide-react'
import { describe, expect, it } from 'vitest'

import { approach, approachSchema } from './approach'

const principle = {
  id: 'users',
  icon: Users,
  title: () => 'Title',
  description: () => 'Text',
}

describe('approach', () => {
  it('lists the four principles of the approach', () => {
    expect(approach.map(({ id }) => id)).toEqual([
      'users',
      'overview',
      'quality',
      'learning',
    ])
  })
})

describe('approachSchema', () => {
  it('accepts a principle with an icon and messages', () => {
    expect(approachSchema.safeParse([principle]).success).toBe(true)
  })

  it('rejects a principle without an icon', () => {
    expect(
      approachSchema.safeParse([{ ...principle, icon: null }]).success,
    ).toBe(false)
  })

  it('rejects duplicate ids', () => {
    expect(approachSchema.safeParse([principle, principle]).success).toBe(false)
  })

  it('rejects an empty approach', () => {
    expect(approachSchema.safeParse([]).success).toBe(false)
  })
})
