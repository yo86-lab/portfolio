import { describe, expect, it } from 'vitest'

import { profile, profileSchema } from './profile'

const say = () => 'Text'
const language = { name: say, level: 'native' }

const valid = {
  headline: say,
  today: say,
  location: say,
  languages: [language],
}

describe('profile', () => {
  it('reads in English whatever the current locale', () => {
    const english = { locale: 'en' } as const

    expect(profile.headline({}, english)).toBe('Full-stack developer')
    expect(profile.today({}, english)).toBe('Work-study student at Matera')
    expect(profile.location({}, english)).toBe('Paris, France')
    expect(
      profile.languages.map(({ name, level }) => ({
        name: name({}, english),
        level,
      })),
    ).toEqual([
      { name: 'French', level: 'native' },
      { name: 'English', level: 'B2' },
      { name: 'Spanish', level: 'B2' },
    ])
  })
})

describe('profileSchema', () => {
  it('accepts a headline, facts and languages', () => {
    expect(profileSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a profile without languages', () => {
    expect(profileSchema.safeParse({ ...valid, languages: [] }).success).toBe(
      false,
    )
  })

  it('rejects an unknown level', () => {
    expect(
      profileSchema.safeParse({
        ...valid,
        languages: [{ ...language, level: 'fluent' }],
      }).success,
    ).toBe(false)
  })

  it('rejects a language listed twice', () => {
    expect(
      profileSchema.safeParse({ ...valid, languages: [language, language] })
        .success,
    ).toBe(false)
  })
})
