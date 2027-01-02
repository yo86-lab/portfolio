import { expect, test } from '@playwright/test'

import { absoluteUrl } from '#/utils/site-url'

const endpoint = absoluteUrl('/mcp')

test('every section shows its title', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Full-stack developer, product-minded.',
    }),
  ).toBeVisible()

  for (const name of [
    'This portfolio also talks to AI',
    'Featured projects',
    'How I work',
    'AI writes fast. I decide what ships to production.',
    'At a glance',
    'Let’s build something together.',
  ]) {
    await expect(
      page.getByRole('heading', { level: 2, name, exact: true }),
    ).toBeVisible()
  }
})

test('the hero buttons lead to the projects and contact pages', async ({
  page,
}) => {
  await page.goto('/')
  const hero = page.getByRole('region', {
    name: 'Full-stack developer, product-minded.',
  })

  await hero.getByRole('link', { name: 'View projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)

  await page.goBack()
  await hero.getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

test.describe('MCP card', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('copies the snippet of the selected client', async ({ page }) => {
    await page.goto('/')
    const copy = page.getByRole('button', { name: 'Copy the command' })

    await copy.click()
    await expect(
      page.getByRole('button', { name: 'Command copied' }),
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      `claude mcp add --transport http yoann_auroy ${endpoint}`,
    )

    await page.getByRole('tab', { name: 'Cursor' }).click()
    await copy.click()
    expect(
      JSON.parse(await page.evaluate(() => navigator.clipboard.readText())),
    ).toEqual({ mcpServers: { yoann_auroy: { url: endpoint } } })
  })
})

test('a refused copy says so', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'))
  })
  await page.goto('/')

  await page.getByRole('button', { name: 'Copy the command' }).click()
  const failed = page.getByRole('button', { name: 'Copy failed' })
  await expect(failed).toHaveText('Failed')
  await expect(
    page.getByRole('status').filter({ hasText: 'Copy failed' }),
  ).toHaveCount(1)
})

test('featured projects lead to their pages', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'View project', exact: true }).click()
  await expect(page).toHaveURL(/\/projects\/unbusted$/)

  await page.goBack()
  await page.getByRole('link', { name: /Secretoprivado/ }).click()
  await expect(page).toHaveURL(/\/projects\/secretoprivado$/)

  await page.goBack()
  await page.getByRole('link', { name: 'See all my projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
})

test('at a glance offers the résumé, GitHub and the about page', async ({
  page,
}) => {
  await page.goto('/')

  const resume = page.getByRole('link', { name: 'Download my résumé' })
  await expect(resume).toHaveAttribute('href', /\.pdf$/)
  await expect(resume).toHaveAttribute('download')

  await expect(
    page.getByRole('figure').getByRole('link', { name: /@Yoann-86/ }),
  ).toHaveAttribute('href', 'https://github.com/Yoann-86')

  await page.getByRole('link', { name: 'More about me' }).click()
  await expect(page).toHaveURL(/\/about$/)
})

test('the contact band leads to the contact page and the email', async ({
  page,
}) => {
  await page.goto('/')
  const band = page.getByRole('region', {
    name: 'Let’s build something together.',
  })

  await expect(
    band.getByRole('link', { name: 'yoann.ar.pro@gmail.com' }),
  ).toHaveAttribute('href', 'mailto:yoann.ar.pro@gmail.com')

  await band.getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

for (const path of ['/', '/fr', '/es', '/fr/about', '/es/contact']) {
  test(`the résumé downloads from ${path}`, async ({ page }) => {
    await page.goto(path)

    const downloadPromise = page.waitForEvent('download')
    await page.locator('a[download]').click()
    const download = await downloadPromise

    expect(new URL(download.url()).pathname).toBe('/resume.pdf')
    expect(download.suggestedFilename()).toBe('CV_Auroy_Yoann_2025.pdf')
  })
}
