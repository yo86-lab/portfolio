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
        .getByRole('menu', { name: settingsLabel })
        .getByRole('group', { name: languageLabel })
        .getByRole('menuitemradio', { name: localeName }),
    ).toBeChecked()
  })
}

test('switching language translates the home page', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('menuitemradio', { name: 'Français' }).click()
  await expect(page).toHaveURL(/\/fr\/?$/)

  await page.getByRole('button', { name: 'Réglages' }).click()
  await expect(page.getByRole('group', { name: 'Langue' })).toBeVisible()
  await expect(
    page.getByRole('menuitemradio', { name: 'Français' }),
  ).toBeChecked()

  await page.getByRole('menuitemradio', { name: 'Español' }).click()
  await expect(page).toHaveURL(/\/es\/?$/)
  await expect(page.getByRole('button', { name: 'Ajustes' })).toBeVisible()
})

test('drives the settings menu with the keyboard', async ({ page }) => {
  await page.goto('/')
  const settings = page.getByRole('button', { name: 'Settings' })

  await settings.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('menuitemradio', { name: 'English' }),
  ).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu', { name: 'Settings' })).toBeHidden()
  await expect(settings).toBeFocused()
})
