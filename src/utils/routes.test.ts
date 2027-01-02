import { describe, expect, it } from 'vitest'
import { expandedPagePaths, pagePaths } from './routes'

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

describe('expandedPagePaths', () => {
  const routes = [
    { fullPath: '/', options: { component: page } },
    { fullPath: '/mcp', options: {} },
    { fullPath: '/files/$name', options: {} },
    { fullPath: '/projects/', options: { component: page } },
    { fullPath: '/projects/$slug', options: { component: page } },
  ]

  it('replaces a dynamic route with its pages', () => {
    expect(
      expandedPagePaths(routes, {
        '/projects/$slug': ['/projects/one', '/projects/two'],
      }),
    ).toEqual(['/', '/projects', '/projects/one', '/projects/two'])
  })

  it('refuses a dynamic route whose pages are unknown', () => {
    expect(() => expandedPagePaths(routes, {})).toThrow(
      'No known pages for the route /projects/$slug',
    )
  })
})
