import { describe, expect, it } from 'vitest'

import { method, methodSchema } from './method'

const step = {
  actor: () => 'me',
  title: () => 'Title',
  description: () => 'Text',
  tools: ['ESLint', () => 'tests'],
}

describe('method', () => {
  it('lists the four steps of the method', () => {
    expect(method).toHaveLength(4)
  })
})

describe('methodSchema', () => {
  it('accepts steps whose tools mix names and messages', () => {
    expect(methodSchema.safeParse([step]).success).toBe(true)
  })

  it('rejects a step without tools', () => {
    expect(methodSchema.safeParse([{ ...step, tools: [] }]).success).toBe(false)
  })

  it('rejects an empty method', () => {
    expect(methodSchema.safeParse([]).success).toBe(false)
  })
})
