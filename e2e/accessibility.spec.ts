import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const darkBackground = 'rgb(14, 14, 17)'
const phone = { width: 390, height: 844 }

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()

  expect(violations).toEqual([])
}

for (const [name, path] of [
  ['home page', '/'],
  ['404 page', '/nowhere'],
] as const) {
  test.describe(name, () => {
    test('has no axe violations in light mode', async ({ page }) => {
      await page.goto(path)

      await expectNoAxeViolations(page)
    })

    test('has no axe violations in dark mode', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.goto(path)
      await expect(page.locator('body')).toHaveCSS(
        'background-color',
        darkBackground,
      )

      await expectNoAxeViolations(page)
    })

    test('has no axe violations on a phone', async ({ page }) => {
      await page.setViewportSize(phone)
      await page.goto(path)

      await expectNoAxeViolations(page)
    })
  })
}

test('the open menus have no axe violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize(phone)
  await page.goto('/')

  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(page.getByRole('menu', { name: 'Settings' })).toBeVisible()
  await expectNoAxeViolations(page)
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Open menu' }).click()
  await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible()
  await expectNoAxeViolations(page)
})

test('a keyboard navigation stays in the app and moves focus to the title', async ({
  page,
}) => {
  await page.goto('/')
  let documentLoads = 0
  page.on('request', (request) => {
    if (request.isNavigationRequest()) documentLoads += 1
  })

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About' })
    .press('Enter')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Hi, I’m Yoann.' }),
  ).toBeFocused()

  await page.setViewportSize(phone)
  await page.getByRole('button', { name: 'Open menu' }).press('Enter')
  const menu = page.getByRole('dialog', { name: 'Menu' })
  await menu.getByRole('link', { name: 'Projects' }).press('Enter')
  await expect(menu).toBeHidden()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Projects' }),
  ).toBeFocused()

  expect(documentLoads).toBe(0)
})

test('no page scrolls sideways at 400% zoom', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 256 })

  for (const path of [
    '/fr/',
    '/fr/projects',
    '/fr/projects/secretoprivado',
    '/fr/about',
    '/fr/contact',
    '/fr/nowhere',
  ]) {
    await page.goto(path)
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    )

    expect(width, path).toBe(320)
  }
})
