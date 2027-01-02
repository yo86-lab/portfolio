import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const siteUrl = 'https://portfolio.example.com'

const person = {
  '@type': 'Person',
  '@id': `${siteUrl}/#person`,
  name: 'Yoann Auroy',
  url: `${siteUrl}/`,
  sameAs: [
    'https://github.com/Yoann-86',
    'https://www.linkedin.com/in/yoann-auroy',
  ],
}

function structuredData(page: Page) {
  return page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts.map((script): unknown => JSON.parse(script.textContent)),
    )
}

test('the server sends the site and its owner with the home page', async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/')

  const data = await structuredData(page)
  expect(data).toMatchObject([
    {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', url: `${siteUrl}/` },
        { ...person, jobTitle: 'Full-stack developer' },
      ],
    },
  ])

  const [{ '@graph': graph }] = data as [{ '@graph': { image?: string }[] }]
  const portrait = await request.get(new URL(graph[1].image ?? '').pathname)
  expect(portrait.headers()['content-type']).toBe('image/webp')

  await context.close()
})

test('the structured data follows a navigation inside the site', async ({
  page,
}) => {
  await page.goto('/fr/projects')
  const nav = page.getByRole('navigation', { name: 'Navigation principale' })
  expect(await structuredData(page)).toEqual([])

  await nav.getByRole('link', { name: 'À propos' }).click()
  await expect
    .poll(() => structuredData(page))
    .toMatchObject([
      {
        '@type': 'ProfilePage',
        url: `${siteUrl}/fr/about`,
        inLanguage: 'fr',
        mainEntity: { ...person, jobTitle: 'Développeur full-stack' },
      },
    ])

  await nav.getByRole('link', { name: 'Projets' }).click()
  await expect.poll(() => structuredData(page)).toEqual([])
})
