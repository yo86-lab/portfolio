import { expect, test } from '@playwright/test'

const shells = [
  {
    locale: 'en',
    path: '/',
    poweredBy: 'Powered by TanStack Start',
    linksLabel: 'Find me elsewhere',
    email: 'Email',
  },
  {
    locale: 'fr',
    path: '/fr/',
    poweredBy: 'Propulsé par TanStack Start',
    linksLabel: 'Me retrouver ailleurs',
    email: 'E-mail',
  },
  {
    locale: 'es',
    path: '/es/',
    poweredBy: 'Desarrollado con TanStack Start',
    linksLabel: 'Encuéntrame en otros sitios',
    email: 'Correo',
  },
]

for (const { locale, path, poweredBy, linksLabel, email } of shells) {
  test(`app shell shows its header and footer in ${locale}`, async ({
    page,
  }) => {
    await page.goto(path)

    await expect(
      page.getByRole('banner').getByRole('link', { name: 'Yoann Auroy' }),
    ).toBeVisible()

    const footer = page.getByRole('contentinfo')
    await expect(footer).toContainText(poweredBy)
    await expect(footer).toContainText('/mcp')

    const links = footer.getByRole('navigation', { name: linksLabel })
    await expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/Yoann-86',
    )
    await expect(links.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/yoann-auroy',
    )
    await expect(links.getByRole('link', { name: email })).toHaveAttribute(
      'href',
      'mailto:yoann.ar.pro@gmail.com',
    )
  })
}

test('web links open in a new tab, the email link does not', async ({
  page,
}) => {
  await page.goto('/')
  const footer = page.getByRole('contentinfo')

  for (const name of ['GitHub', 'LinkedIn']) {
    const link = footer.getByRole('link', {
      name: `${name} (opens in a new tab)`,
    })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  }

  await expect(
    footer.getByRole('link', { name: 'Email', exact: true }),
  ).not.toHaveAttribute('target')
})

test('the brand link leads back to the localized home', async ({ page }) => {
  await page.goto('/fr/')

  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Yoann Auroy' }),
  ).toHaveAttribute('href', '/fr/')
})

test('the skip link is the first stop and moves focus to the content', async ({
  page,
}) => {
  await page.goto('/')
  const skipLink = page.getByRole('link', { name: 'Skip to content' })

  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()
  await expect(skipLink).toBeInViewport()

  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the settings button is a 44 px touch target', async ({ page }) => {
    await page.goto('/')

    const box = await page
      .getByRole('button', { name: 'Settings' })
      .boundingBox()

    expect(box?.width).toBe(44)
    expect(box?.height).toBe(44)
  })
})

test('the settings button stays compact on a desktop', async ({ page }) => {
  await page.goto('/')

  const box = await page.getByRole('button', { name: 'Settings' }).boundingBox()

  expect(box?.width).toBe(32)
  expect(box?.height).toBe(32)
})
