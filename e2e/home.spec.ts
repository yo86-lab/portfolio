import { expect, test } from '@playwright/test'

const homes = [
  {
    locale: 'en',
    path: '/',
    settingsLabel: 'Settings',
    languageLabel: 'Language',
    localeName: 'English',
  },
  {
    locale: 'fr',
    path: '/fr/',
    settingsLabel: 'Réglages',
    languageLabel: 'Langue',
    localeName: 'Français',
  },
  {
    locale: 'es',
    path: '/es/',
    settingsLabel: 'Ajustes',
    languageLabel: 'Idioma',
    localeName: 'Español',
  },
]

for (const {
  locale,
  path,
  settingsLabel,
  languageLabel,
  localeName,
} of homes) {
  test(`home page shows its text in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Portfolio' }),
    ).toBeVisible()

    await page.getByRole('button', { name: settingsLabel }).click()

    await expect(
      page
        .getByRole('dialog', { name: settingsLabel })
        .getByRole('radiogroup', { name: languageLabel })
        .getByRole('radio', { name: localeName }),
    ).toBeChecked()
  })
}

test('switching language translates the home page', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('radio', { name: 'Français' }).click()
  await expect(page).toHaveURL(/\/fr\/?$/)

  await page.getByRole('button', { name: 'Réglages' }).click()
  await expect(page.getByRole('radiogroup', { name: 'Langue' })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Français' })).toBeChecked()

  await page.getByRole('radio', { name: 'Español' }).click()
  await expect(page).toHaveURL(/\/es\/?$/)
  await expect(page.getByRole('button', { name: 'Ajustes' })).toBeVisible()
})

test('closes the settings with Escape', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeHidden()
})
