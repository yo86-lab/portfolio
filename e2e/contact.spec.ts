import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { absoluteUrl } from '#/utils/site-url'

const email = 'yoann.ar.pro@gmail.com'
const darkBackground = 'rgb(14, 14, 17)'

const locales = [
  {
    locale: 'en',
    path: '/contact',
    title: 'Get in touch.',
    formTitle: 'Send a message',
    aside: 'Other ways to reach me',
    submit: 'Send message',
  },
  {
    locale: 'fr',
    path: '/fr/contact',
    title: 'Écrivez-moi.',
    formTitle: 'Envoyer un message',
    aside: 'Autres moyens de me joindre',
    submit: 'Envoyer le message',
  },
  {
    locale: 'es',
    path: '/es/contact',
    title: 'Escríbeme.',
    formTitle: 'Enviar un mensaje',
    aside: 'Otras formas de contactarme',
    submit: 'Enviar mensaje',
  },
]

for (const { locale, path, title, formTitle, aside, submit } of locales) {
  test(`the contact page is translated in ${locale}`, async ({ page }) => {
    await page.goto(path)

    await expect(page.locator('html')).toHaveAttribute('lang', locale)
    await expect(
      page.getByRole('heading', { level: 1, name: title }),
    ).toBeVisible()
    await expect(page.getByRole('form', { name: formTitle })).toBeVisible()
    await expect(page.getByRole('button', { name: submit })).toBeVisible()
    await expect(page.getByRole('complementary', { name: aside })).toBeVisible()
  })
}

function contactForm(page: Page) {
  const form = page.getByRole('form', { name: 'Send a message' })

  return {
    form,
    name: form.getByRole('textbox', { name: 'Name' }),
    email: form.getByRole('textbox', { name: 'Email' }),
    subjects: form.getByRole('radiogroup', { name: 'Subject' }),
    message: form.getByRole('textbox', { name: 'Message' }),
    submit: form.getByRole('button', { name: 'Send message' }),
  }
}

test('validation errors show on submit, then update as the visitor types', async ({
  page,
}) => {
  await page.goto('/contact')
  const {
    form,
    name,
    email: emailField,
    subjects,
    message,
    submit,
  } = contactForm(page)

  await name.fill('Camille')
  await expect(form.getByText('Enter your name.')).toBeHidden()

  await name.fill('')
  await submit.click()

  await expect(name).toHaveAttribute('aria-invalid', 'true')
  await expect(name).toBeFocused()
  await expect(name).toHaveAccessibleDescription('Enter your name.')
  await expect(emailField).toHaveAccessibleDescription(
    'This address doesn’t look valid.',
  )
  await expect(form.getByText('Choose a subject.')).toBeVisible()
  await expect(message).toHaveAccessibleDescription(
    'A few more words: 20 characters minimum.',
  )

  await name.fill('Camille Martin')
  await expect(form.getByText('Enter your name.')).toBeHidden()
  await expect(name).not.toHaveAttribute('aria-invalid', 'true')

  await emailField.fill('camille@example')
  await expect(form.getByText('This address doesn’t look valid.')).toBeVisible()
  await emailField.fill('camille@example.com')
  await expect(form.getByText('This address doesn’t look valid.')).toBeHidden()

  await subjects.getByText('A project').click()
  await expect(form.getByText('Choose a subject.')).toBeHidden()

  await message.fill('Hello Yoann,')
  await expect(form.getByText('12 / 2000')).toBeVisible()
  await expect(
    form.getByText('A few more words: 20 characters minimum.'),
  ).toBeVisible()
  await message.fill('Hello Yoann, shall we talk about your project?')
  await expect(
    form.getByText('20 characters minimum.', { exact: true }),
  ).toBeVisible()
  await expect(form.getByRole('alert')).toHaveCount(0)

  await submit.click()
  await expect(form.locator('[aria-invalid="true"]')).toHaveCount(0)
  await expect(page).toHaveURL(/\/contact$/)
})

const serverFunctions = '**/_serverFn/**'

const sendResult = (status: 'sent' | 'rate_limited') => ({
  contentType: 'application/json',
  headers: { 'x-tss-serialized': 'true' },
  body: JSON.stringify({
    t: 10,
    i: 0,
    p: {
      k: ['result'],
      v: [
        { t: 10, i: 1, p: { k: ['status'], v: [{ t: 1, s: status }] }, o: 0 },
      ],
    },
    o: 0,
  }),
})

const visitorMessage = 'Hello Yoann, shall we talk about your project?'

async function fillValidForm(page: Page) {
  const fields = contactForm(page)

  await fields.name.fill('Camille Martin')
  await fields.email.fill('camille@example.com')
  await fields.subjects.getByText('A project').click()
  await fields.message.fill(visitorMessage)

  return fields
}

function successPanel(page: Page) {
  return page.getByRole('region', { name: 'Send a message' })
}

test('sending shows a pending state, then promises a reply', async ({
  page,
}) => {
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(serverFunctions, async (route) => {
    await released
    await route.fulfill(sendResult('sent'))
  })
  await page.goto('/contact')
  const { form, submit } = await fillValidForm(page)

  await submit.click()

  const pending = form.getByRole('button', { name: 'Sending…' })
  await expect(pending).toBeVisible()
  await expect(pending).toHaveAttribute('aria-disabled', 'true')

  release()

  const panel = successPanel(page)
  await expect(
    panel.getByRole('heading', { name: 'Message sent. Thank you!' }),
  ).toBeFocused()
  await expect(
    panel.getByText(
      'I’ll get back to you within 48 business hours, at the address you gave.',
    ),
  ).toBeVisible()
  await expect(form).toHaveCount(0)

  await panel.getByRole('button', { name: 'Send another message' }).click()
  const fields = contactForm(page)
  await expect(fields.name).toBeFocused()
  await expect(fields.name).toHaveValue('')
  await expect(fields.message).toHaveValue('')
})

test('the server sends the message and confirms it', async ({ page }) => {
  await page.goto('/contact')
  const { submit } = await fillValidForm(page)

  await submit.click()

  await expect(
    successPanel(page).getByRole('heading', {
      name: 'Message sent. Thank you!',
    }),
  ).toBeVisible()
})

test('a failed send keeps the text and explains what to do', async ({
  page,
}) => {
  await page.route(serverFunctions, (route) =>
    route.fulfill({ status: 500, body: 'Internal Server Error' }),
  )
  await page.goto('/contact')
  const { form, name, message, submit } = await fillValidForm(page)

  await submit.click()

  const alert = form.getByRole('alert')
  await expect(alert).toContainText('Your message wasn’t sent')
  await expect(alert).toContainText(
    'Something went wrong on my side. Your text is still here',
  )
  await expect(name).toHaveValue('Camille Martin')
  await expect(message).toHaveValue(visitorMessage)
  await expect(form.getByRole('button', { name: 'Send message' })).toBeEnabled()
})

test('too many messages keeps the text and asks to wait', async ({ page }) => {
  await page.route(serverFunctions, (route) =>
    route.fulfill(sendResult('rate_limited')),
  )
  await page.goto('/contact')
  const { form, message, submit } = await fillValidForm(page)

  await submit.click()

  await expect(form.getByRole('alert')).toContainText(
    'Too many messages in a short time.',
  )
  await expect(message).toHaveValue(visitorMessage)
})

test('a filled honeypot looks sent to the bot', async ({ page }) => {
  await page.goto('/contact')
  await fillValidForm(page)
  await page.locator('#contact-website').fill('https://spam.example', {
    force: true,
  })

  const response = page.waitForResponse(serverFunctions)
  await contactForm(page).submit.click()

  expect((await response).status()).toBe(200)
  await expect(
    successPanel(page).getByRole('heading', {
      name: 'Message sent. Thank you!',
    }),
  ).toBeVisible()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('submitting keeps the fields out of the URL', async ({ page }) => {
    await page.goto('/contact')
    const { submit } = await fillValidForm(page)

    const submission = page.waitForRequest((request) =>
      request.isNavigationRequest(),
    )
    await submit.click()
    const request = await submission

    expect(request.method()).toBe('POST')
    expect(new URL(request.url()).search).toBe('')
    expect((await request.response())?.status()).toBe(200)
    await expect(page).toHaveURL(/\/contact$/)
    await expect(contactForm(page).form).toBeVisible()
  })
})

test('the form is usable with the keyboard alone', async ({ page }) => {
  await page.goto('/contact')
  const {
    form,
    name,
    email: emailField,
    subjects,
    message,
    submit,
  } = contactForm(page)

  await name.focus()
  await page.keyboard.type('Camille Martin')
  await page.keyboard.press('Tab')
  await expect(emailField).toBeFocused()
  await page.keyboard.type('camille@example.com')

  await page.keyboard.press('Tab')
  const job = subjects.getByRole('radio', { name: 'A job offer' })
  await expect(job).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(subjects.getByRole('radio', { name: 'A project' })).toBeChecked()

  await page.keyboard.press('Tab')
  await expect(message).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(submit).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(message).toBeFocused()
  await expect(message).toHaveAttribute('aria-invalid', 'true')

  await expect(
    form.getByRole('textbox', { name: 'Leave this field empty' }),
  ).toHaveCount(0)
})

test.describe('email card', () => {
  test.use({ permissions: ['clipboard-read', 'clipboard-write'] })

  test('copies the email address', async ({ page }) => {
    await page.goto('/contact')
    const aside = page.getByRole('complementary', {
      name: 'Other ways to reach me',
    })

    await aside.getByRole('button', { name: 'Copy email address' }).click()
    await expect(
      aside.getByRole('button', { name: 'Email address copied' }),
    ).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      email,
    )
  })
})

test('the side column links to every other way to reach me', async ({
  page,
}) => {
  await page.goto('/contact')
  const aside = page.getByRole('complementary', {
    name: 'Other ways to reach me',
  })

  await expect(
    aside.getByRole('link', { name: 'Open a new email' }),
  ).toHaveAttribute('href', `mailto:${email}`)
  await expect(aside.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/yoann-auroy',
  )
  await expect(aside.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/Yoann-86',
  )
  const resume = aside.getByRole('link', { name: /My résumé/ })
  await expect(resume).toHaveAttribute('href', /\.pdf$/)
  await expect(resume).toHaveAttribute('download')
  await expect(resume).toContainText('PDF · 173 KB')
  await expect(aside.getByText('get_contact')).toBeVisible()
  await expect(aside.getByText('send_email')).toBeVisible()
  await expect(aside.getByText(absoluteUrl('/mcp'))).toBeVisible()
})

const reactAriaPendingAnnouncement = '[data-live-announcer]'

async function expectNoAxeViolations(
  page: Page,
  { exclude = [] }: { exclude?: string[] } = {},
) {
  const builder = new AxeBuilder({ page })
  for (const selector of exclude) builder.exclude(selector)
  const { violations } = await builder.analyze()

  expect(violations).toEqual([])
}

async function showErrors(page: Page) {
  await contactForm(page).submit.click()
  await expect(page.getByText('Choose a subject.')).toBeVisible()
}

test.describe('accessibility', () => {
  test('has no axe violations in light mode', async ({ page }) => {
    await page.goto('/contact')

    await expectNoAxeViolations(page)
    await showErrors(page)
    await expectNoAxeViolations(page)
  })

  test('has no axe violations in dark mode', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/contact')
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      darkBackground,
    )

    await expectNoAxeViolations(page)
    await showErrors(page)
    await expectNoAxeViolations(page)
  })

  test('has no axe violations in the send states', async ({ page }) => {
    await page.route(serverFunctions, (route) =>
      route.fulfill({ status: 500, body: 'Internal Server Error' }),
    )
    await page.goto('/contact')
    const { submit } = await fillValidForm(page)

    await submit.click()
    await expect(page.getByRole('alert')).toBeVisible()
    await expectNoAxeViolations(page)

    await page.unroute(serverFunctions)
    await page.route(serverFunctions, (route) =>
      route.fulfill(sendResult('sent')),
    )
    await submit.click()
    await expect(
      page.getByRole('heading', { name: 'Message sent. Thank you!' }),
    ).toBeVisible()
    await expectNoAxeViolations(page, {
      exclude: [reactAriaPendingAnnouncement],
    })
  })

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } })

    test('has no axe violations', async ({ page }) => {
      await page.goto('/contact')

      await expectNoAxeViolations(page)
      await showErrors(page)
      await expectNoAxeViolations(page)
    })
  })
})
