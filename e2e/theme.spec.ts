import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const lightBackground = 'rgb(250, 250, 251)'
const darkBackground = 'rgb(14, 14, 17)'

async function openSettings(page: Page) {
  await page.getByRole('button', { name: 'Settings' }).click()
}

test.describe('with a dark system preference', () => {
  test.use({ colorScheme: 'dark' })

  test('follows the system theme by default', async ({ page }) => {
    await page.goto('/')

    await expect(page.locator('html')).not.toHaveAttribute('data-theme')
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      darkBackground,
    )
  })

  test('keeps a forced light theme across reloads', async ({ page }) => {
    await page.goto('/')
    await openSettings(page)
    await page.getByRole('menuitemradio', { name: 'Light' }).click()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      lightBackground,
    )

    await page.reload()
    await openSettings(page)

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(
      page.getByRole('menuitemradio', { name: 'Light' }),
    ).toBeChecked()
  })
})

test('switches to dark and back to the system theme', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    lightBackground,
  )

  await openSettings(page)
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    darkBackground,
  )

  await openSettings(page)
  await page.getByRole('menuitemradio', { name: 'System' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    lightBackground,
  )
})
