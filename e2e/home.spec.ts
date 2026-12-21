import { expect, test } from '@playwright/test'

const homes = [
  {
    locale: 'en',
    path: '/',
    settingsLabel: 'Settings',
    languageLabel: 'Language',
    localeName: 'English',
    headline: 'Full-stack developer, product-minded.',
    sections: [
      'This portfolio also talks to AI',
      'Featured projects',
      'How I work',
      'AI writes fast. I decide what ships to production.',
      'At a glance',
      'A role, a project, a question?',
    ],
  },
  {
    locale: 'fr',
    path: '/fr/',
    settingsLabel: 'Réglages',
    languageLabel: 'Langue',
    localeName: 'Français',
    headline: 'Développeur full-stack, orienté produit.',
    sections: [
      'Ce portfolio parle aussi aux IA',
      'Projets à la une',
      'Ma façon de travailler',
      'L’IA écrit vite. Je décide de ce qui part en prod.',
      'En bref',
      'Un poste, un projet, une question ?',
    ],
  },
  {
    locale: 'es',
    path: '/es/',
    settingsLabel: 'Ajustes',
    languageLabel: 'Idioma',
    localeName: 'Español',
    headline: 'Desarrollador full-stack, orientado a producto.',
    sections: [
      'Este portfolio también habla con las IA',
      'Proyectos destacados',
      'Mi forma de trabajar',
      'La IA escribe rápido. Yo decido qué llega a producción.',
      'En resumen',
      '¿Un puesto, un proyecto, una pregunta?',
    ],
  },
]

for (const {
  locale,
  path,
  settingsLabel,
  languageLabel,
  localeName,
  headline,
  sections,
} of homes) {
  test(`home page shows its text in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(
      page.getByRole('heading', { level: 1, name: headline }),
    ).toBeVisible()

    for (const name of sections) {
      await expect(
        page.getByRole('heading', { level: 2, name, exact: true }),
      ).toBeVisible()
    }

    await page.getByRole('button', { name: settingsLabel }).click()

    await expect(
      page
        .getByRole('menu', { name: settingsLabel })
        .getByRole('group', { name: languageLabel })
        .getByRole('menuitemradio', { name: localeName }),
    ).toBeChecked()
  })
}

test('switching language translates the home page', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('menuitemradio', { name: 'Français' }).click()
  await expect(page).toHaveURL(/\/fr\/?$/)

  await page.getByRole('button', { name: 'Réglages' }).click()
  await expect(page.getByRole('group', { name: 'Langue' })).toBeVisible()
  await expect(
    page.getByRole('menuitemradio', { name: 'Français' }),
  ).toBeChecked()

  await page.getByRole('menuitemradio', { name: 'Español' }).click()
  await expect(page).toHaveURL(/\/es\/?$/)
  await expect(page.getByRole('button', { name: 'Ajustes' })).toBeVisible()
})

test('drives the settings menu with the keyboard', async ({ page }) => {
  await page.goto('/')
  const settings = page.getByRole('button', { name: 'Settings' })

  await settings.focus()
  await page.keyboard.press('Enter')
  await expect(
    page.getByRole('menuitemradio', { name: 'English' }),
  ).toBeFocused()

  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu', { name: 'Settings' })).toBeHidden()
  await expect(settings).toBeFocused()
})

test.describe('MCP card', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('copies the command of the selected client', async ({ page }) => {
    await page.goto('/')
    const tabs = page.getByRole('tablist', { name: 'MCP clients' })

    await expect(
      tabs.getByRole('tab', { name: 'Claude Code' }),
    ).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('button', { name: 'Copy the command' }).click()

    await expect(
      page.getByRole('button', { name: 'Command copied' }),
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      'claude mcp add --transport http portfolio https://yoannauroy.fr/mcp',
    )

    await tabs.getByRole('tab', { name: 'Cursor' }).click()
    await expect(page.getByRole('tabpanel')).toContainText('~/.cursor/mcp.json')
    await page.getByRole('button', { name: 'Copy the command' }).click()

    expect(
      JSON.parse(await page.evaluate(() => navigator.clipboard.readText())),
    ).toEqual({
      mcpServers: { portfolio: { url: 'https://yoannauroy.fr/mcp' } },
    })
  })

  test('switches clients with the arrow keys', async ({ page }) => {
    await page.goto('/fr/')
    const claudeCode = page.getByRole('tab', { name: 'Claude Code' })
    const codex = page.getByRole('tab', { name: 'Codex' })

    await expect(async () => {
      await claudeCode.focus()
      await page.keyboard.press('ArrowRight')
      await expect(codex).toBeFocused({ timeout: 1000 })
    }).toPass()

    await expect(page.getByRole('tabpanel')).toContainText('codex mcp add')
  })
})

test('featured projects lead to their pages', async ({ page }) => {
  await page.goto('/fr/')

  await page.getByRole('link', { name: 'Voir le projet' }).click()
  await expect(page).toHaveURL(/\/fr\/projects\/unbusted$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Unbusted' }),
  ).toBeVisible()

  await page.goBack()
  await page.getByRole('link', { name: /Secretoprivado/ }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'Secretoprivado' }),
  ).toBeVisible()

  await page.goBack()
  await page.getByRole('link', { name: 'Voir tous mes projets' }).click()
  await expect(page).toHaveURL(/\/fr\/projects$/)
})

test('at a glance offers the résumé and the GitHub activity', async ({
  page,
}) => {
  await page.goto('/')

  const resume = page.getByRole('link', { name: 'Download my résumé' })
  await expect(resume).toHaveAttribute('href', /\.pdf$/)
  await expect(resume).toHaveAttribute('download')

  const activity = page.getByRole('figure')
  await expect(activity).toContainText('GitHub activity')
  await expect(activity).toContainText('Activity unavailable right now.')
  await expect(
    activity.getByRole('link', { name: /@Yoann-86/ }),
  ).toHaveAttribute('href', 'https://github.com/Yoann-86')
})

test('the contact band links to the contact page and the email', async ({
  page,
}) => {
  await page.goto('/es/')
  const band = page.getByRole('region', {
    name: '¿Un puesto, un proyecto, una pregunta?',
  })

  await expect(
    band.getByRole('link', { name: 'yoann.ar.pro@gmail.com' }),
  ).toHaveAttribute('href', 'mailto:yoann.ar.pro@gmail.com')
  await band.getByRole('link', { name: 'Contactarme' }).click()
  await expect(page).toHaveURL(/\/es\/contact$/)
})

test('the hero contact button leads to the contact page', async ({ page }) => {
  await page.goto('/')

  await page
    .getByRole('region', { name: 'Full-stack developer, product-minded.' })
    .getByRole('link', { name: 'Contact me' })
    .click()

  await expect(page).toHaveURL(/\/contact$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Contact' }),
  ).toBeVisible()
})
