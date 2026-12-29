import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const darkBackground = 'rgb(14, 14, 17)'

const pages = [
  {
    locale: 'en',
    path: '/about',
    title: 'Hi, I’m Yoann.',
    sections: [
      'My toolbox',
      'Where I come from, where I’m going',
      'Away from the screen',
      'Frequently asked questions',
      'Shall we talk?',
    ],
    firstAnswer: /I wanted a job I enjoy/,
    horizon: 'within 1 year',
  },
  {
    locale: 'fr',
    path: '/fr/about',
    title: 'Bonjour, moi c’est Yoann.',
    sections: [
      'Ma boîte à outils',
      'D’où je pars, où je vais',
      'En dehors du code',
      'Ce qu’on me demande souvent',
      'On en parle ?',
    ],
    firstAnswer: /J’ai voulu faire un métier qui me plaît/,
    horizon: 'd’ici 1 an',
  },
  {
    locale: 'es',
    path: '/es/about',
    title: 'Hola, soy Yoann.',
    sections: [
      'Mi caja de herramientas',
      'De dónde parto, adónde voy',
      'Fuera de la pantalla',
      'Lo que me preguntan a menudo',
      '¿Hablamos?',
    ],
    firstAnswer: /Quería un trabajo que me gustara/,
    horizon: 'en 1 año',
  },
]

for (const { locale, path, title, sections, firstAnswer, horizon } of pages) {
  test(`the about page shows every section in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', locale)

    for (const name of sections) {
      await expect(
        page.getByRole('heading', { level: 2, name, exact: true }),
      ).toBeVisible()
    }

    await expect(page.getByText(firstAnswer)).toBeVisible()
    await expect(page.getByText(horizon, { exact: true })).toBeVisible()
    await expect(page).toHaveTitle('Yoann Auroy')
  })
}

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
