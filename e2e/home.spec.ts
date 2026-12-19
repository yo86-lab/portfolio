import { expect, test } from '@playwright/test'

const homePathByLocale = {
  en: '/',
  fr: '/fr/',
  es: '/es/',
} as const

for (const [locale, path] of Object.entries(homePathByLocale)) {
  test(`home page renders in ${locale}`, async ({ page }) => {
    const response = await page.goto(path)

    expect(response?.ok()).toBe(true)
    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
}
