import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const locales = [
  {
    locale: 'en',
    path: '/projects/unbusted',
    sections: [
      'Where it started',
      'What the app does',
      'The choices, and why',
      'In pictures',
      'What I take from it',
    ],
    role: 'Solo, from specs to production',
  },
  {
    locale: 'fr',
    path: '/fr/projects/unbusted',
    sections: [
      'Le point de départ',
      'Ce que fait l’app',
      'Les choix, et pourquoi',
      'En images',
      'Ce que j’en retiens',
    ],
    role: 'Seul, des specs à la mise en production',
  },
  {
    locale: 'es',
    path: '/es/projects/unbusted',
    sections: [
      'El punto de partida',
      'Qué hace la app',
      'Las decisiones, y por qué',
      'En imágenes',
      'Lo que me llevo',
    ],
    role: 'En solitario, de las especificaciones a la puesta en producción',
  },
]

for (const { locale, path, sections, role } of locales) {
  test(`the project page shows every section in ${locale}`, async ({
    page,
  }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: 'Unbusted' }),
    ).toBeVisible()
    await expect(page.getByText(role)).toBeVisible()

    for (const name of sections) {
      await expect(
        page.getByRole('heading', { level: 2, name, exact: true }),
      ).toBeVisible()
    }
  })
}

test('the table of contents marks the section it leads to', async ({
  page,
}) => {
  await page.goto('/projects/unbusted')
  const toc = page.getByRole('navigation', { name: '// on this page' })

  await expect(
    toc.getByRole('link', { name: 'Context', exact: true }),
  ).toHaveAttribute('aria-current', 'location')

  const takeaway = toc.getByRole('link', { name: 'Takeaway' })
  await takeaway.click()

  await expect(page).toHaveURL(/#takeaway$/)
  await expect(takeaway).toHaveAttribute('aria-current', 'location')
  await expect(
    page.getByRole('heading', { level: 2, name: 'What I take from it' }),
  ).toBeInViewport()
})

test('the takeaway leads into the next steps', async ({ page }) => {
  await page.goto('/projects/unbusted')
  const takeaway = page.locator('#takeaway')

  await expect(takeaway.getByText('What’s next', { exact: true })).toBeVisible()
  await expect(
    takeaway.getByRole('list', { name: 'What’s next' }).getByRole('listitem'),
  ).toHaveText([
    '›A social side: clubs and players post news, follow each other’s posts and interact',
    '›Season rankings and cash games',
  ])
})

test('the takeaway stands alone without next steps', async ({ page }) => {
  await page.goto('/projects/secretoprivado')
  const takeaway = page.locator('#takeaway')

  await expect(takeaway.getByRole('paragraph')).toHaveCount(1)
  await expect(takeaway.getByRole('list')).toHaveCount(0)
})

test('a project page hides the sections it has no content for', async ({
  page,
}) => {
  await page.goto('/projects/secretoprivado')

  await expect(page.getByText('What’s next')).toHaveCount(0)
  await expect(
    page.getByRole('navigation', { name: '// on this page' }).getByRole('link'),
  ).toHaveCount(5)
})

test('the next project link goes round the projects', async ({ page }) => {
  await page.goto('/projects/unbusted')
  const others = page.getByRole('navigation', { name: 'Other projects' })

  await others.getByRole('link', { name: /Secretoprivado/ }).click()
  await expect(page).toHaveURL(/\/projects\/secretoprivado$/)

  await others.getByRole('link', { name: /The Tilted Director/ }).click()
  await expect(page).toHaveURL(/\/projects\/the-tilted-director$/)

  await others.getByRole('link', { name: /Unbusted/ }).click()
  await expect(page).toHaveURL(/\/projects\/unbusted$/)

  await others.getByRole('link', { name: 'All projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
})

test('the breadcrumb leads back to the projects list', async ({ page }) => {
  await page.goto('/fr/projects/the-tilted-director')

  await page
    .getByRole('navigation', { name: 'Fil d’Ariane' })
    .getByRole('link', { name: 'Tous les projets' })
    .click()
  await expect(page).toHaveURL(/\/fr\/projects$/)
})

test('an unknown project shows the 404 page', async ({ page }) => {
  const response = await page.goto('/projects/nowhere')

  expect(response?.status()).toBe(404)
  await expect(
    page.getByRole('heading', { level: 1, name: 'This page doesn’t exist' }),
  ).toBeVisible()
})

test.describe('accessibility', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test.describe(`${colorScheme} theme`, () => {
      test.use({ colorScheme })

      test('the project page has no axe violation', async ({ page }) => {
        await page.goto('/projects/unbusted')
        const { violations } = await new AxeBuilder({ page }).analyze()

        expect(violations).toEqual([])
      })
    })
  }

  test.describe('mobile', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('the project page has no axe violation', async ({ page }) => {
      await page.goto('/projects/secretoprivado')
      const { violations } = await new AxeBuilder({ page }).analyze()

      expect(violations).toEqual([])
    })

    test('the project page with next steps has no axe violation', async ({
      page,
    }) => {
      await page.goto('/fr/projects/unbusted')
      const { violations } = await new AxeBuilder({ page }).analyze()

      expect(violations).toEqual([])
    })
  })
})
