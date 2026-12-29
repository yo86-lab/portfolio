import { describe, expect, it } from 'vitest'

import { faq, faqSchema } from './faq'

const entry = { id: 'remote', question: () => 'Q', answer: () => 'A' }

describe('faq', () => {
  it('lists the frequently asked questions', () => {
    expect(faq.map(({ id }) => id)).toEqual([
      'career-change',
      'projects',
      'architecture',
      'ai',
    ])
  })
})

describe('faqSchema', () => {
  it('accepts a question with its answer', () => {
    expect(faqSchema.safeParse([entry]).success).toBe(true)
  })

  it('rejects an id that is not a slug', () => {
    expect(faqSchema.safeParse([{ ...entry, id: 'Remote' }]).success).toBe(
      false,
    )
  })

  it('rejects duplicate ids', () => {
    expect(faqSchema.safeParse([entry, entry]).success).toBe(false)
  })

  it('rejects an empty list', () => {
    expect(faqSchema.safeParse([]).success).toBe(false)
  })
})
