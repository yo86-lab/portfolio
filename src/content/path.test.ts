import { describe, expect, it } from 'vitest'

import { path, pathSchema } from './path'

const say = () => 'Text'

const valid = {
  assets: [{ id: 'production', title: say, description: say }],
  goal: { horizonYears: 3, title: say, reason: say },
  nextSteps: [say],
}

describe('path', () => {
  it('goes from four assets to a goal within three years', () => {
    expect(path.assets.map(({ id }) => id)).toEqual([
      'production',
      'products',
      'ai',
      'product-mind',
    ])
    expect(path.goal.horizonYears).toBe(3)
    expect(path.nextSteps).toHaveLength(3)
  })
})

describe('pathSchema', () => {
  it('accepts assets, a goal and next steps', () => {
    expect(pathSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects duplicate asset ids', () => {
    expect(
      pathSchema.safeParse({
        ...valid,
        assets: [...valid.assets, ...valid.assets],
      }).success,
    ).toBe(false)
  })

  it('rejects a path without assets', () => {
    expect(pathSchema.safeParse({ ...valid, assets: [] }).success).toBe(false)
  })

  it('rejects a horizon that is not a whole number of years', () => {
    for (const horizonYears of [0, 1.5, 11]) {
      expect(
        pathSchema.safeParse({
          ...valid,
          goal: { ...valid.goal, horizonYears },
        }).success,
      ).toBe(false)
    }
  })

  it('rejects a path without next steps', () => {
    expect(pathSchema.safeParse({ ...valid, nextSteps: [] }).success).toBe(
      false,
    )
  })
})
