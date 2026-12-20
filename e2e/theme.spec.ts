import { expect, test } from '@playwright/test'

const lightBackground = 'rgb(250, 250, 251)'
const darkBackground = 'rgb(14, 14, 17)'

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
    await page.getByRole('button', { name: 'Light' }).click()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      lightBackground,
    )

    await page.reload()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await expect(page.getByRole('button', { name: 'Light' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

test('switches to dark and back to the system theme', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    lightBackground,
  )

  await page.getByRole('button', { name: 'Dark' }).click()
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    darkBackground,
  )

  await page.getByRole('button', { name: 'System' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme')
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    lightBackground,
  )
})
