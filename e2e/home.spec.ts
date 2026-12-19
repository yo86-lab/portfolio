import { expect, test } from '@playwright/test'

const homes = [
  { locale: 'en', path: '/', currentLocaleText: 'Current locale: en' },
  { locale: 'fr', path: '/fr/', currentLocaleText: 'Langue actuelle : fr' },
  { locale: 'es', path: '/es/', currentLocaleText: 'Idioma actual: es' },
]

for (const { locale, path, currentLocaleText } of homes) {
  test(`home page shows its text in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Portfolio' }),
    ).toBeVisible()
    await expect(page.getByText(currentLocaleText)).toBeVisible()
  })
}

test('switching language translates the home page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('Current locale: en')).toBeVisible()

  await page.getByRole('button', { name: 'FR' }).click()
  await expect(page.getByText('Langue actuelle : fr')).toBeVisible()
  await expect(page).toHaveURL(/\/fr\/?$/)

  await page.getByRole('button', { name: 'ES' }).click()
  await expect(page.getByText('Idioma actual: es')).toBeVisible()
  await expect(page).toHaveURL(/\/es\/?$/)
})
