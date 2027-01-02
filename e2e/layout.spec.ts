import { expect, test } from '@playwright/test'

const lightBackground = 'rgb(250, 250, 251)'
const darkBackground = 'rgb(14, 14, 17)'

test('app shell shows its header and footer', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('banner').getByRole('link', { name: 'Yoann Auroy' }),
  ).toBeVisible()

  const footer = page.getByRole('contentinfo')
  await expect(footer).toContainText('Powered by TanStack Start')
  await expect(footer).toContainText('/mcp')

  const links = footer.getByRole('navigation', { name: 'Find me elsewhere' })
  await expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/Yoann-86',
  )
  await expect(links.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/yoann-auroy',
  )
  await expect(links.getByRole('link', { name: 'Email' })).toHaveAttribute(
    'href',
    'mailto:yoann.ar.pro@gmail.com',
  )
})

test('the footer year comes from the server, whatever the visitor clock says', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.clock.setFixedTime(new Date('2099-06-15T12:00:00Z'))

  await page.goto('/')
  await page.waitForLoadState('networkidle')

  const serverYear = new Date().getFullYear()
  await expect(page.getByRole('contentinfo')).toContainText(`© ${serverYear} `)
  await expect(page.getByRole('contentinfo')).not.toContainText('2099')
  expect(errors).toEqual([])
})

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

  test('the menu leads to the pages', async ({ page }) => {
    await page.goto('/')
    const menu = page.getByRole('dialog', { name: 'Menu' })

    await page.getByRole('button', { name: 'Open menu' }).click()
    await menu.getByRole('link', { name: 'About' }).click()

    await expect(page).toHaveURL(/\/about$/)
    await expect(menu).toBeHidden()
  })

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

test('the main navigation leads to every page', async ({ page }) => {
  await page.goto('/')
  const banner = page.getByRole('banner')
  const nav = banner.getByRole('navigation', { name: 'Main navigation' })

  for (const [name, path, title] of [
    ['Projects', /\/projects$/, 'Projects'],
    ['About', /\/about$/, 'Hi, I’m Yoann.'],
    ['Contact', /\/contact$/, 'Get in touch.'],
  ] as const) {
    await nav.getByRole('link', { name }).click()
    await expect(page).toHaveURL(path)
    await expect(
      page.getByRole('heading', { level: 1, name: title, exact: true }),
    ).toBeVisible()
  }

  await banner.getByRole('link', { name: 'Yoann Auroy' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('switches the theme and keeps it across reloads', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  const body = page.locator('body')
  await expect(body).toHaveCSS('background-color', lightBackground)

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expect(html).toHaveAttribute('data-theme', 'dark')
  await expect(body).toHaveCSS('background-color', darkBackground)

  await page.reload()
  await expect(body).toHaveCSS('background-color', darkBackground)

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('menuitemradio', { name: 'System' }).click()
  await expect(html).not.toHaveAttribute('data-theme')
  await expect(body).toHaveCSS('background-color', lightBackground)
})

test('switches the language and keeps the current page', async ({ page }) => {
  await page.goto('/about')

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('menuitemradio', { name: 'Français' }).click()

  await expect(page).toHaveURL(/\/fr\/about$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Bonjour, moi c’est Yoann.' }),
  ).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
})
