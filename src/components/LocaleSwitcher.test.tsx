import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import LocaleSwitcher from '#/components/LocaleSwitcher'
import { m } from '#/paraglide/messages'
import { baseLocale, locales } from '#/paraglide/runtime'

describe('LocaleSwitcher', () => {
  it('renders one button per locale and marks the current one as pressed', () => {
    render(<LocaleSwitcher />)

    expect(
      screen.getByText(m.current_locale({ locale: baseLocale })),
    ).toBeInTheDocument()

    for (const locale of locales) {
      const button = screen.getByRole('button', { name: locale.toUpperCase() })

      expect(button).toHaveAttribute(
        'aria-pressed',
        String(locale === baseLocale),
      )
    }
  })
})
