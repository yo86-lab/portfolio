import { expect, test } from '@playwright/test'
import type { APIRequestContext, Page } from '@playwright/test'

const siteUrl = 'https://portfolio.example.com'

const staticPaths = ['/', '/about', '/contact', '/projects']

function readSitemap(page: Page, xml: string) {
  return page.evaluate((source) => {
    const sitemap = new DOMParser().parseFromString(source, 'application/xml')

    return {
      isWellFormed: sitemap.querySelector('parsererror') === null,
      entries: [...sitemap.querySelectorAll('url')].map((entry) => ({
        url: entry.querySelector('loc')?.textContent ?? '',
        alternates: [...entry.getElementsByTagName('xhtml:link')].map(
          (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
        ),
      })),
    }
  }, xml)
}

function readHead(page: Page, html: string) {
  return page.evaluate((source) => {
    const { head } = new DOMParser().parseFromString(source, 'text/html')

    return {
      canonicals: [...head.querySelectorAll('link[rel="canonical"]')].map(
        (link) => link.getAttribute('href'),
      ),
      alternates: [...head.querySelectorAll('link[rel="alternate"]')].map(
        (link) => [link.getAttribute('hreflang'), link.getAttribute('href')],
      ),
    }
  }, html)
}

async function fetchSitemap(page: Page, request: APIRequestContext) {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe(
    'application/xml; charset=utf-8',
  )

  const { isWellFormed, entries } = await readSitemap(
    page,
    await response.text(),
  )
  expect(isWellFormed).toBe(true)
  return entries
}

test('the sitemap lists every page once per language', async ({
  page,
  request,
}) => {
  const urls = (await fetchSitemap(page, request)).map(({ url }) => url)

  await page.goto('/projects')
  const projectPaths = await page
    .locator('main a[href^="/projects/"]')
    .evaluateAll((links) => [
      ...new Set(links.map((link) => link.getAttribute('href') ?? '')),
    ])
  expect(projectPaths).not.toEqual([])

  const expected = [...staticPaths, ...projectPaths].flatMap((path) =>
    ['', '/fr', '/es'].map((prefix) => `${siteUrl}${prefix}${path}`),
  )
  expect(urls.sort()).toEqual(expected.sort())
})

test('every address of the sitemap is a canonical page', async ({
  page,
  request,
}) => {
  for (const { url, alternates } of await fetchSitemap(page, request)) {
    await test.step(url, async () => {
      const response = await request.get(url.replace(siteUrl, ''), {
        maxRedirects: 0,
      })

      expect(response.status()).toBe(200)
      expect(await readHead(page, await response.text())).toEqual({
        canonicals: [url],
        alternates,
      })
    })
  }
})

test('robots.txt closes a site outside the production domain', async ({
  request,
}) => {
  const response = await request.get('/robots.txt')

  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('text/plain; charset=utf-8')
  expect(await response.text()).toBe('User-agent: *\nDisallow: /\n')
})

for (const path of ['/sitemap.xml', '/robots.txt']) {
  test(`${path} has no localized copy`, async ({ request }) => {
    for (const locale of ['fr', 'es']) {
      const response = await request.get(`/${locale}${path}`, {
        maxRedirects: 0,
      })

      expect(response.status()).toBe(301)
      expect(response.headers()['location']).toBe(path)
    }
  })
}
