import { expect, test } from '@playwright/test'

test('a small image loads a small variant', async ({ page }) => {
  await page.goto('/projects')
  const capture = page.getByRole('article').first().getByRole('img')

  await expect
    .poll(() =>
      capture.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0)

  const { src, currentSrc } = await capture.evaluate(
    (image: HTMLImageElement) => ({
      src: image.src,
      currentSrc: image.currentSrc,
    }),
  )
  expect(currentSrc).not.toBe(src)

  const variant = await page.request.get(currentSrc)
  const original = await page.request.get(src)
  expect(original.ok()).toBe(true)
  expect((await variant.body()).length).toBeLessThan(
    (await original.body()).length / 4,
  )
})

test('a hidden brand logo is not downloaded', async ({ page }) => {
  const logos: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('InBug')) logos.push(request.url())
  })

  await page.goto('/contact')
  await page.waitForLoadState('networkidle')

  expect(logos).toHaveLength(1)
  expect(logos[0]).toContain('InBug-Black')
})
