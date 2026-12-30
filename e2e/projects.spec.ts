import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const locales = [
  {
    path: '/projects',
    title: 'Projects',
    summary: ['3 projects', '1 in development', '2 live'],
  },
  {
    path: '/fr/projects',
    title: 'Projets',
    summary: ['3 projets', '1 en développement', '2 en ligne'],
  },
  {
    path: '/es/projects',
    title: 'Proyectos',
    summary: ['3 proyectos', '1 en desarrollo', '2 en línea'],
  },
]

for (const { path, title, summary } of locales) {
  test(`lists the projects by year at ${path}`, async ({ page }) => {
    await page.goto(path)

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    for (const count of summary) {
      await expect(page.getByText(count, { exact: true }).first()).toBeVisible()
    }
    await expect(
      page.getByRole('heading', { level: 2 }).filter({ hasText: /^\d{4}$/ }),
    ).toHaveText(['2026'])
    await expect(page.getByRole('heading', { level: 3 })).toHaveText([
      'Unbusted',
      'Secretoprivado',
      'The Tilted Director',
    ])
  })
}

test('each entry leads to its project page', async ({ page }) => {
  await page.goto('/projects')

  await page.getByRole('link', { name: 'Secretoprivado', exact: true }).click()
  await expect(page).toHaveURL(/\/projects\/secretoprivado$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Secretoprivado',
  )
})

test('a click anywhere on an entry opens the project', async ({ page }) => {
  await page.goto('/fr/projects')

  await page
    .getByRole('article', { name: 'The Tilted Director' })
    .click({ position: { x: 400, y: 80 } })
  await expect(page).toHaveURL(/\/fr\/projects\/the-tilted-director$/)
})

test('entries link to the website and the code when they exist', async ({
  page,
}) => {
  await page.goto('/projects')

  const unbusted = page.getByRole('article', { name: 'Unbusted' })
  const secretoprivado = page.getByRole('article', { name: 'Secretoprivado' })

  await expect(unbusted.getByRole('link')).toHaveCount(1)
  await expect(
    secretoprivado.getByRole('link', { name: 'Site Secretoprivado' }),
  ).toHaveAttribute('href', 'https://secretoprivado.github.io/wines_catalog/')
  await expect(
    secretoprivado.getByRole('link', { name: 'Code Secretoprivado' }),
  ).toHaveAttribute('href', 'https://github.com/secretoprivado/wines_catalog')
})

test('the contact band leads to the contact page', async ({ page }) => {
  await page.goto('/projects')
  const band = page.getByRole('region', {
    name: 'A job offer, a project, a question?',
  })

  await expect(
    band.getByText('Let’s talk about your team and what you’re building.'),
  ).toBeVisible()
  await expect(
    band.getByRole('link', { name: 'yoann.ar.pro@gmail.com' }),
  ).toHaveAttribute('href', 'mailto:yoann.ar.pro@gmail.com')

  await band.getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

test('the contact band is translated', async ({ page }) => {
  await page.goto('/fr/projects')

  await expect(
    page.getByRole('heading', {
      level: 2,
      name: 'Une offre, un projet, une question ?',
    }),
  ).toBeVisible()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no accessibility violations in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/projects')

    const { violations } = await new AxeBuilder({ page }).analyze()

    expect(violations).toEqual([])
  })
}

test('has no accessibility violations on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/fr/projects')

  const { violations } = await new AxeBuilder({ page }).analyze()

  expect(violations).toEqual([])
})
