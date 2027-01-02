import { readdirSync, readFileSync } from 'node:fs'

import { createRouter } from '@tanstack/react-router'
import { afterEach, describe, expect, it } from 'vitest'

import { getContext } from '#/integrations/tanstack-query/root-provider'
import { baseLocale, locales, overwriteGetLocale } from '#/paraglide/runtime'
import { routeTree } from '#/routeTree.gen'
import { expandedPagePaths } from '#/utils/routes'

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
const maxImageBytes = 300_000
const openGraphFolder = 'src/assets/open-graph'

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
      projectSeo({
        slug: 'demo',
        title: 'Demo',
        summary: () => 'A demo',
        image: { src: '/screenshot.webp', alt: () => 'A screenshot' },
        openGraphImage: '/demo.png',
      }),
    ).toEqual({
      path: '/projects/demo',
      title: 'Demo · Yoann Auroy',
      description: 'A demo',
      type: 'article',
      image: { src: '/demo.png', alt: 'A screenshot' },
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

describe('the pages of the site', () => {
  it('are all described, dynamic routes included', () => {
    const { routesByPath } = createRouter({ routeTree, context: getContext() })

    expect(
      expandedPagePaths(Object.values(routesByPath), dynamicPagePaths()).sort(),
    ).toEqual(
      allPages()
        .map(({ path }) => path)
        .sort(),
    )
  })
})

describe('the Open Graph images', () => {
  it('are one per project, and one for the other pages', () => {
    const images = allPages().map(({ image }) => image.src)

    expect(new Set(images).size).toBe(projects.length + 1)
    expect(readdirSync(openGraphFolder)).toHaveLength(projects.length + 1)
  })

  it.each(readdirSync(openGraphFolder))(
    '%s is a light PNG of 1200 × 630',
    (name) => {
      const file = readFileSync(`${openGraphFolder}/${name}`)

      expect(file.toString('latin1', 1, 4)).toBe('PNG')
      expect([file.readUInt32BE(16), file.readUInt32BE(20)]).toEqual([
        1200, 630,
      ])
      expect(file.length).toBeLessThan(maxImageBytes)
    },
  )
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
