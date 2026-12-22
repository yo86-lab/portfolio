import { describe, expect, it } from 'vitest'
import { pagePaths } from './routes'

const page = () => null

describe('pagePaths', () => {
  it('keeps only the routes that render a page, sorted', () => {
    expect(
      pagePaths([
        { fullPath: '/projects', options: { component: page } },
        { fullPath: '/mcp', options: {} },
        { fullPath: '/', options: { component: page } },
      ]),
    ).toEqual(['/', '/projects'])
  })

  it('lists a path once when two routes share it', () => {
    expect(
      pagePaths([
        { fullPath: '/', options: { component: page } },
        { fullPath: '/', options: { component: page } },
      ]),
    ).toEqual(['/'])
  })

  it('leaves out dynamic routes and trailing slashes', () => {
    expect(
      pagePaths([
        { fullPath: '/projects/', options: { component: page } },
        { fullPath: '/projects/$slug', options: { component: page } },
      ]),
    ).toEqual(['/projects'])
  })

  it('returns an empty list without routes', () => {
    expect(pagePaths([])).toEqual([])
  })
})
