import { expect, test } from '@playwright/test'

const homes = [
  { locale: 'en', path: '/', languageLabel: 'Language', localeName: 'English' },
  {
    locale: 'fr',
    path: '/fr/',
    languageLabel: 'Langue',
    localeName: 'Français',
  },
  {
    locale: 'es',
    path: '/es/',
    languageLabel: 'Idioma',
    localeName: 'Español',
  },
]

for (const { locale, path, languageLabel, localeName } of homes) {
  test(`home page shows its text in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Portfolio' }),
    ).toBeVisible()
    await expect(
      page
        .getByRole('radiogroup', { name: languageLabel })
        .getByRole('radio', { name: localeName }),
    ).toBeChecked()
  })
}

test('switching language translates the home page', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('radiogroup', { name: 'Language' })).toBeVisible()

  await page.getByRole('radio', { name: 'Français' }).click()
  await expect(page.getByRole('radiogroup', { name: 'Langue' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Français' })).toBeChecked()
  await expect(page).toHaveURL(/\/fr\/?$/)

  await page.getByRole('radio', { name: 'Español' }).click()
  await expect(page.getByRole('radiogroup', { name: 'Idioma' })).toBeVisible()
  await expect(page).toHaveURL(/\/es\/?$/)
})
