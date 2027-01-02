import { afterEach, describe, expect, it } from 'vitest'

import { baseLocale, locales, overwriteGetLocale } from '#/paraglide/runtime'

import { projects } from './projects'
import {
  aboutSeo,
  contactSeo,
  dynamicPagePaths,
  homeSeo,
  projectSeo,
  projectsSeo,
} from './seo'

const maxDescriptionLength = 170

function allPages() {
  return [
    homeSeo(),
    projectsSeo(),
    aboutSeo(),
    contactSeo(),
    ...projects.map(projectSeo),
  ]
}

afterEach(() => overwriteGetLocale(() => baseLocale))

describe('homeSeo', () => {
  it('leads with the owner, then the job', () => {
    expect(homeSeo()).toMatchObject({
      path: '/',
      title: 'Yoann Auroy · Full-stack developer',
      type: 'website',
    })
  })
})

describe('projectsSeo', () => {
  it('describes the list of projects', () => {
    expect(projectsSeo()).toMatchObject({
      path: '/projects',
      title: 'Projects · Yoann Auroy',
      type: 'website',
    })
  })
})

describe('projectSeo', () => {
  it('describes a project with its summary', () => {
    expect(
      projectSeo({ slug: 'demo', title: 'Demo', summary: () => 'A demo' }),
    ).toEqual({
      path: '/projects/demo',
      title: 'Demo · Yoann Auroy',
      description: 'A demo',
      type: 'article',
    })
  })
})

describe('aboutSeo', () => {
  it('describes the about page', () => {
    expect(aboutSeo()).toMatchObject({
      path: '/about',
      title: 'About · Yoann Auroy',
      type: 'website',
    })
  })
})

describe('contactSeo', () => {
  it('describes the contact page', () => {
    expect(contactSeo()).toMatchObject({
      path: '/contact',
      title: 'Contact · Yoann Auroy',
      type: 'website',
    })
  })
})

describe('dynamicPagePaths', () => {
  it('lists the page of every project', () => {
    expect(dynamicPagePaths()).toEqual({
      '/projects/$slug': projects.map(({ slug }) => `/projects/${slug}`),
    })
  })
})

describe.each(locales)('pages in %s', (locale) => {
  it('have their own title and a short description of their own', () => {
    overwriteGetLocale(() => locale)
    const pages = allPages()

    expect(new Set(pages.map(({ title }) => title)).size).toBe(pages.length)
    expect(new Set(pages.map(({ description }) => description)).size).toBe(
      pages.length,
    )
    for (const { description } of pages) {
      expect(description.length).toBeLessThanOrEqual(maxDescriptionLength)
    }
  })
})
