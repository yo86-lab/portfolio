import { describe, expect, it } from 'vitest'

import { interests, interestsSchema } from './interests'

const say = () => 'Text'

const valid = [{ id: 'game', title: say, description: say }]

describe('interests', () => {
  it('lists the game, the sport and poker', () => {
    expect(interests.map(({ id }) => id)).toEqual(['game', 'sport', 'poker'])
  })

  it('reads in English whatever the current locale', () => {
    expect(interests.map(({ title }) => title({}, { locale: 'en' }))).toEqual([
      'Game of the moment: Silksong',
      'Cycling and running',
      'Poker',
    ])
  })
})

describe('interestsSchema', () => {
  it('accepts interests with distinct ids', () => {
    expect(interestsSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an empty list', () => {
    expect(interestsSchema.safeParse([]).success).toBe(false)
  })

  it('rejects an unknown id', () => {
    expect(
      interestsSchema.safeParse([{ ...valid[0], id: 'chess' }]).success,
    ).toBe(false)
  })

  it('rejects duplicate ids', () => {
    expect(interestsSchema.safeParse([...valid, ...valid]).success).toBe(false)
  })
})
