import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const darkBackground = 'rgb(14, 14, 17)'

test('the about page shows every section', async ({ page }) => {
  await page.goto('/about')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Hi, I’m Yoann.' }),
  ).toBeVisible()

  for (const name of [
    'My toolbox',
    'Where I come from, where I’m going',
    'Away from the screen',
    'Frequently asked questions',
    'Shall we talk?',
  ]) {
    await expect(
      page.getByRole('heading', { level: 2, name, exact: true }),
    ).toBeVisible()
  }

  await expect(page.getByText(/I wanted a job I enjoy/)).toBeVisible()
  await expect(page.getByText('within 1 year', { exact: true })).toBeVisible()
  await expect(page).toHaveTitle('About · Yoann Auroy')
})

test('the intro shows the portrait and offers the résumé and contact', async ({
  page,
}) => {
  await page.goto('/about')
  const intro = page.getByRole('region', { name: 'Hi, I’m Yoann.' })

  await expect(
    intro.getByRole('img', { name: 'Portrait of Yoann Auroy' }),
  ).toBeVisible()

  const resume = intro.getByRole('link', { name: 'Download my résumé' })
  await expect(resume).toHaveAttribute('href', /\.pdf$/)
  await expect(resume).toHaveAttribute('download')

  await intro.getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

test('the facts and the interests are listed', async ({ page }) => {
  await page.goto('/about')

  for (const fact of [
    'Paris, France',
    'Work-study student at Matera',
    'French (native), English B2, Spanish B2',
  ]) {
    await expect(
      page.getByRole('definition').filter({ hasText: fact }),
    ).toHaveText(fact)
  }

  await expect(
    page
      .getByRole('region', { name: 'Away from the screen' })
      .getByRole('heading', { level: 3 }),
  ).toHaveText(['Game of the moment: Silksong', 'Cycling and running', 'Poker'])
})

test('skills are grouped by level of use', async ({ page }) => {
  await page.goto('/about')

  await expect(
    page.getByRole('list', { name: 'Every day' }).getByRole('listitem'),
  ).toContainText([
    'Ruby on Rails',
    'React',
    'TypeScript',
    'Sidekiq',
    'Claude Code',
    'PostgreSQL',
  ])
  await expect(
    page.getByRole('list', { name: 'Learning' }).getByRole('listitem'),
  ).toContainText(['Go', 'MCP protocol'])
})

test('the FAQ opens one answer at a time with the keyboard', async ({
  page,
}) => {
  await page.goto('/about')
  const first = page.getByRole('button', { name: 'Why this career change?' })
  const second = page.getByRole('button', {
    name: 'What kind of projects do you prefer to work on?',
  })

  await expect(first).toHaveAttribute('aria-expanded', 'true')
  await expect(second).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByText(/complex business products/)).toBeHidden()

  await first.focus()
  await page.keyboard.press('Tab')
  await expect(second).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(second).toHaveAttribute('aria-expanded', 'true')
  await expect(page.getByText(/complex business products/)).toBeVisible()
  await expect(first).toHaveAttribute('aria-expanded', 'false')

  await page.keyboard.press('Space')
  await expect(second).toHaveAttribute('aria-expanded', 'false')
})

test('the contact band leads to the contact page and LinkedIn', async ({
  page,
}) => {
  await page.goto('/about')
  const band = page.getByRole('region', { name: 'Shall we talk?' })

  await expect(band.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/yoann-auroy',
  )

  await band.getByRole('link', { name: 'Contact me' }).click()
  await expect(page).toHaveURL(/\/contact$/)
})

async function expectNoAxeViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()

  expect(violations).toEqual([])
}

test.describe('accessibility', () => {
  test('has no axe violations in light mode', async ({ page }) => {
    await page.goto('/about')

    await expectNoAxeViolations(page)
  })

  test('has no axe violations in dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/about')
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      darkBackground,
    )

    await expectNoAxeViolations(page)
  })

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('has no axe violations', async ({ page }) => {
      await page.goto('/about')

      await expectNoAxeViolations(page)
    })
  })
})
