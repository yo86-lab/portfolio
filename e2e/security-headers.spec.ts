import { expect, test as base } from '@playwright/test'
import type { APIResponse, Page } from '@playwright/test'

const test = base.extend<{ violations: string[] }>({
  violations: async ({ page }, provide) => {
    const violations: string[] = []
    page.on('console', (message) => {
      if (/content security policy/i.test(message.text())) {
        violations.push(message.text())
      }
    })
    await provide(violations)
  },
})

const noncePattern = /'nonce-([^']+)'/

function expectBaseHeaders(response: APIResponse) {
  const headers = response.headers()

  expect(headers['x-content-type-options']).toBe('nosniff')
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin')
  expect(headers['permissions-policy']).toContain('camera=()')
  expect(headers['cross-origin-opener-policy']).toBe('same-origin')
  expect(headers['strict-transport-security']).toBeUndefined()
}

for (const { name, path, status } of [
  { name: 'a page', path: '/', status: 200 },
  { name: 'a localized page', path: '/fr/about', status: 200 },
  { name: 'the 404 page', path: '/nowhere', status: 404 },
  { name: 'the MCP endpoint', path: '/mcp', status: 405 },
  { name: 'a refused server function', path: '/_serverFn/x', status: 403 },
]) {
  test(`${name} gets every security header`, async ({ request }) => {
    const response = await request.get(path)

    expect(response.status()).toBe(status)
    expectBaseHeaders(response)
    const policy = response.headers()['content-security-policy']
    expect(policy).toMatch(/script-src 'self' 'nonce-[^']+';/)
    expect(policy).not.toContain('unsafe-eval')
    expect(policy).toContain("frame-ancestors 'none'")
  })
}

test('static files get the headers that suit every response', async ({
  request,
}) => {
  const html = await (await request.get('/')).text()
  const stylesheet = html.match(/\/assets\/[^"]+\.css/)?.[0] ?? ''

  for (const path of [stylesheet, '/resume.pdf', '/favicon.svg']) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).not.toContain('text/html')
    expectBaseHeaders(response)
  }

  const missing = await request.get('/assets/missing.js')
  expect(missing.status()).toBe(404)
  expectBaseHeaders(missing)
})

test('every script carries the nonce of its own response', async ({
  request,
}) => {
  const nonces = await Promise.all(
    ['/', '/'].map(async (path) => {
      const response = await request.get(path)
      const policy = response.headers()['content-security-policy']
      const nonce = policy.match(noncePattern)?.[1]
      const scripts = (await response.text()).match(/<script[^>]*>/g) ?? []

      expect(scripts.length).toBeGreaterThan(0)
      for (const script of scripts) {
        expect(script).toContain(`nonce="${nonce}"`)
      }
      return nonce
    }),
  )

  expect(new Set(nonces).size).toBe(2)
})

test('the browser blocks an inline script without the nonce', async ({
  page,
  violations,
}) => {
  await page.goto('/')
  expect(violations).toEqual([])

  await page.evaluate(() => {
    const script = document.createElement('script')
    script.textContent = 'document.title = "hacked"'
    document.body.append(script)
  })

  await expect.poll(() => violations).toHaveLength(1)
  await expect(page).not.toHaveTitle('hacked')
})

async function expectNoViolationOnLoad(
  page: Page,
  violations: string[],
  path: string,
) {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
  expect(violations, path).toEqual([])
}

test('no page breaks the policy on load', async ({ page, violations }) => {
  for (const path of [
    '/',
    '/about',
    '/projects',
    '/projects/unbusted',
    '/contact',
    '/fr/contact',
    '/es/',
    '/nowhere',
  ]) {
    await expectNoViolationOnLoad(page, violations, path)
  }
})

test('client navigation, menus, tabs and the FAQ respect the policy', async ({
  page,
  violations,
}) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Cursor' }).click()

  const settings = page.getByRole('button', { name: 'Settings' })
  await settings.click()
  await page.getByRole('menuitemradio', { name: 'Dark' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  const nav = page.getByRole('navigation', { name: 'Main navigation' })
  await nav.getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await nav.getByRole('link', { name: 'About' }).click()
  await expect(page).toHaveURL(/\/about$/)

  const question = page.getByRole('button', {
    name: 'What kind of projects do you prefer to work on?',
  })
  await question.click()
  await expect(question).toHaveAttribute('aria-expanded', 'true')

  await settings.click()
  await page.getByRole('menuitemradio', { name: 'Français' }).click()
  await expect(page).toHaveURL(/\/fr\/about$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')

  expect(violations).toEqual([])
})

test('the contact form respects the policy', async ({ page, violations }) => {
  await page.goto('/contact')
  const form = page.getByRole('form', { name: 'Send a message' })
  const submit = form.getByRole('button', { name: 'Send message' })

  await submit.click()
  await expect(form.getByText('Choose a subject.')).toBeVisible()

  await form.getByRole('textbox', { name: 'Name' }).fill('Camille Martin')
  await form.getByRole('textbox', { name: 'Email' }).fill('camille@example.com')
  await form.getByText('A project').click()
  await form
    .getByRole('textbox', { name: 'Message' })
    .fill('Hello Yoann, shall we talk about your project?')
  await submit.click()
  await expect(
    page.getByRole('heading', { name: 'Message sent. Thank you!' }),
  ).toBeVisible()

  expect(violations).toEqual([])
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('the menu dialog respects the policy', async ({ page, violations }) => {
    await page.goto('/')
    const menu = page.getByRole('dialog', { name: 'Menu' })

    await page.getByRole('button', { name: 'Open menu' }).click()
    await menu.getByRole('link', { name: 'Contact' }).click()
    await expect(page).toHaveURL(/\/contact$/)
    await expect(menu).toBeHidden()

    expect(violations).toEqual([])
  })
})
