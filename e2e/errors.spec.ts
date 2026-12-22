import { expect, test } from '@playwright/test'

const pages = [
  {
    locale: 'en',
    path: '/nowhere',
    title: 'This page doesn’t exist',
    home: 'Back to home',
    homeUrl: /\/$/,
  },
  {
    locale: 'fr',
    path: '/fr/nulle-part',
    title: 'Cette page n’existe pas',
    home: 'Retour à l’accueil',
    homeUrl: /\/fr\/?$/,
  },
  {
    locale: 'es',
    path: '/es/ninguna-parte',
    title: 'Esta página no existe',
    home: 'Volver al inicio',
    homeUrl: /\/es\/?$/,
  },
]

for (const { locale, path, title, home, homeUrl } of pages) {
  test(`unknown address shows the 404 page in ${locale}`, async ({ page }) => {
    const response = await page.goto(path)

    expect(response?.status()).toBe(404)
    await expect(
      page.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible()

    await page.getByRole('link', { name: home }).click()
    await expect(page).toHaveURL(homeUrl)
  })
}

test('404 page lists the site routes and the missing one', async ({ page }) => {
  await page.goto('/projects/portfolio-v1')

  const routes = page.getByRole('list', { name: 'Site routes' })

  await expect(routes.getByRole('listitem')).toHaveText([
    '/',
    '/about',
    '/contact',
    '/projects',
    '/projects/portfolio-v1no route',
  ])
  await expect(page.getByRole('link', { name: 'Let me know' })).toHaveAttribute(
    'href',
    /^mailto:[^?]+\?subject=Broken%20link%20to%20%2Fprojects%2Fportfolio-v1&body=/,
  )
})
