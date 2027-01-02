import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const siteUrl = 'https://portfolio.example.com'

const pages = [
  { path: '/', title: 'Yoann Auroy · Full-stack developer' },
  { path: '/projects', title: 'Projects · Yoann Auroy' },
  { path: '/projects/unbusted', title: 'Unbusted · Yoann Auroy' },
  { path: '/about', title: 'About · Yoann Auroy' },
  { path: '/contact', title: 'Contact · Yoann Auroy' },
]

function contents(page: Page, selector: string) {
  return page
    .locator(`head meta${selector}`)
    .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')))
}

function addresses(page: Page) {
  return page
    .locator('head link[rel="canonical"], head link[rel="alternate"]')
    .evaluateAll((links) =>
      links.map((link) => [
        link.getAttribute('hreflang') ?? 'canonical',
        link.getAttribute('href'),
      ]),
    )
}

function expectedAddresses(path: string, locale: 'en' | 'fr' | 'es' = 'en') {
  const urls = {
    en: `${siteUrl}${path}`,
    fr: `${siteUrl}/fr${path}`,
    es: `${siteUrl}/es${path}`,
  }

  return [
    ['canonical', urls[locale]],
    ...Object.entries(urls),
    ['x-default', urls.en],
  ]
}

async function expectNotIndexed(page: Page) {
  await expect(page).toHaveTitle('This page doesn’t exist · Yoann Auroy')
  expect(await contents(page, '[name="robots"]')).toEqual(['noindex'])
  expect(await addresses(page)).toEqual([])
}

for (const { path, title } of pages) {
  test(`${path} describes itself and its translations`, async ({ page }) => {
    await page.goto(path)

    await expect(page).toHaveTitle(title)
    expect(await addresses(page)).toEqual(expectedAddresses(path))
    expect(await contents(page, '[name="robots"]')).toEqual([])
    expect(await contents(page, '[property="og:title"]')).toEqual([title])
    expect(await contents(page, '[property="og:url"]')).toEqual([
      `${siteUrl}${path}`,
    ])

    const description = await contents(page, '[name="description"]')
    expect(description).toEqual([expect.stringMatching(/\S/)])
    expect(await contents(page, '[property="og:description"]')).toEqual(
      description,
    )
  })
}

test('the server sends the head of a localized page', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/fr/about')

  await expect(page).toHaveTitle('À propos · Yoann Auroy')
  expect(await addresses(page)).toEqual(expectedAddresses('/about', 'fr'))
  expect(await contents(page, '[property="og:url"]')).toEqual([
    `${siteUrl}/fr/about`,
  ])
  expect(await contents(page, '[property="og:type"]')).toEqual(['website'])
  expect(await contents(page, '[property="og:site_name"]')).toEqual([
    'Yoann Auroy',
  ])
  expect(await contents(page, '[property="og:locale"]')).toEqual(['fr_FR'])
  expect(await contents(page, '[property="og:locale:alternate"]')).toEqual([
    'en_US',
    'es_ES',
  ])
  expect(await contents(page, '[name="twitter:card"]')).toEqual([
    'summary_large_image',
  ])

  await context.close()
})

for (const { path } of pages) {
  test(`${path} is shared with an image`, async ({ page, request }) => {
    await page.goto(path)

    const [image] = await contents(page, '[property="og:image"]')
    expect(image).toMatch(new RegExp(`^${siteUrl}/assets/.+\\.png$`))

    const response = await request.get(new URL(image ?? '').pathname)
    expect(response.headers()['content-type']).toBe('image/png')
    expect(response.headers()['cache-control']).toContain('immutable')
  })
}

test('the head follows a navigation inside the site', async ({ page }) => {
  await page.goto('/fr/')
  expect(await addresses(page)).toEqual(expectedAddresses('/', 'fr'))
  await page.evaluate(() => {
    document.body.dataset.sameDocument = 'true'
  })

  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Projets', exact: true })
    .click()

  await expect(page).toHaveTitle('Projets · Yoann Auroy')
  await expect
    .poll(() => addresses(page))
    .toEqual(expectedAddresses('/projects', 'fr'))
  expect(await contents(page, '[property="og:url"]')).toEqual([
    `${siteUrl}/fr/projects`,
  ])
  expect(await contents(page, '[property="og:locale:alternate"]')).toEqual([
    'en_US',
    'es_ES',
  ])
  await expect(page.locator('body')).toHaveAttribute(
    'data-same-document',
    'true',
  )
})

test('an unknown address stays out of search engines', async ({ page }) => {
  await page.goto('/nowhere')
  await expectNotIndexed(page)

  await page.getByRole('link', { name: 'Back to home' }).click()

  await expect(page).toHaveTitle('Yoann Auroy · Full-stack developer')
  await expect.poll(() => addresses(page)).toEqual(expectedAddresses('/'))
  expect(await contents(page, '[name="robots"]')).toEqual([])
})

test('an unknown project stays out of search engines', async ({ page }) => {
  await page.goto('/projects/nowhere')
  await expectNotIndexed(page)
})
