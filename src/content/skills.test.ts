import { describe, expect, it } from 'vitest'

import { skills, skillsAt, skillsSchema } from './skills'

const mcp = () => 'MCP protocol'

const valid = [
  { name: 'React', level: 'daily' },
  { name: 'Vitest', level: 'comfortable' },
  { name: mcp, level: 'learning' },
]

describe('skills', () => {
  it('lists the skills by level of use', () => {
    expect(skillsAt(skills, 'daily').map(({ name }) => name)).toEqual([
      'Ruby on Rails',
      'React',
      'TypeScript',
      'Sidekiq',
      'Claude Code',
      'PostgreSQL',
    ])
    expect(skillsAt(skills, 'comfortable').map(({ name }) => name)).toEqual([
      'SQL',
      'Node.js',
      'TanStack',
      'Vitest',
      'Playwright',
      'Sentry',
      'WebSocket',
    ])
    expect(skillsAt(skills, 'learning')).toHaveLength(2)
  })
})

describe('skillsAt', () => {
  it('keeps only the skills of the given level', () => {
    expect(skillsAt(skillsSchema.parse(valid), 'learning')).toEqual([
      { name: mcp, level: 'learning' },
    ])
  })
})

describe('skillsSchema', () => {
  it('accepts plain names and messages', () => {
    expect(skillsSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an unknown level', () => {
    expect(
      skillsSchema.safeParse([...valid, { name: 'Go', level: 'expert' }])
        .success,
    ).toBe(false)
  })

  it('rejects a skill listed twice', () => {
    expect(
      skillsSchema.safeParse([...valid, { name: 'React', level: 'learning' }])
        .success,
    ).toBe(false)
  })

  it('rejects a level without skills', () => {
    expect(skillsSchema.safeParse(valid.slice(0, 2)).success).toBe(false)
  })

  it('rejects an empty name', () => {
    expect(
      skillsSchema.safeParse([...valid, { name: ' ', level: 'daily' }]).success,
    ).toBe(false)
  })
})
