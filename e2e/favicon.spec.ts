import { expect, test } from '@playwright/test'

const icons = [
  {
    href: '/favicon.ico',
    contentType: /^image\/(x-icon|vnd\.microsoft\.icon)/,
  },
  { href: '/favicon.svg', contentType: /^image\/svg\+xml/ },
  { href: '/apple-touch-icon.png', contentType: /^image\/png/ },
]

test('head declares the favicons', async ({ page }) => {
  await page.goto('/')

  const hrefs = await page
    .locator('head link[rel="icon"], head link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

  expect(hrefs).toEqual(icons.map(({ href }) => href))
})

for (const { href, contentType } of icons) {
  test(`${href} is served`, async ({ request }) => {
    const response = await request.get(href)

    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toMatch(contentType)
  })
}
