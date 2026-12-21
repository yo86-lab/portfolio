import { expect, test } from '@playwright/test'

const pages = [
  { path: '/projects', title: 'Projects' },
  { path: '/fr/about', title: 'À propos' },
  { path: '/es/contact', title: 'Contacto' },
  { path: '/projects/the-tilted-director', title: 'The Tilted Director' },
]

for (const { path, title } of pages) {
  test(`${path} shows a placeholder page`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible()
    await expect(page.getByRole('main')).toContainText(
      /under construction|en construction|en construcción/,
    )
  })
}

test('an unknown project shows the 404 page', async ({ page }) => {
  const response = await page.goto('/projects/nowhere')

  expect(response?.status()).toBe(404)
})

test('the main navigation leads to every page', async ({ page }) => {
  await page.goto('/fr/')
  const nav = page.getByRole('navigation', { name: 'Navigation principale' })

  await nav.getByRole('link', { name: 'Projets' }).click()
  await expect(page).toHaveURL(/\/fr\/projects$/)
  await nav.getByRole('link', { name: 'À propos' }).click()
  await expect(page).toHaveURL(/\/fr\/about$/)
  await nav.getByRole('link', { name: 'Contact' }).click()
  await expect(page).toHaveURL(/\/fr\/contact$/)
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the menu leads to the pages', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('button', { name: 'Open menu' }).click()
    await page
      .getByRole('dialog', { name: 'Menu' })
      .getByRole('link', { name: 'About' })
      .click()

    await expect(page).toHaveURL(/\/about$/)
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
  })
})
