import { useState } from 'react'
import { useRouteContext } from '@tanstack/react-router'

import { Button } from '#/components/ui/Button'
import { m } from '#/paraglide/messages'
import { saveTheme, themes } from '#/utils/theme'
import type { Theme } from '#/utils/theme'

const themeLabels: Record<Theme, () => string> = {
  system: m.theme_system,
  light: m.theme_light,
  dark: m.theme_dark,
}

export function ThemeSwitcher() {
  const { theme: initialTheme } = useRouteContext({ from: '__root__' })
  const [theme, setTheme] = useState(initialTheme)

  const chooseTheme = (nextTheme: Theme) => {
    saveTheme(document, nextTheme)
    setTheme(nextTheme)
  }

  return (
    <div role="group" aria-label={m.theme_label()} className="flex gap-1">
      {themes.map((option) => (
        <Button
          key={option}
          size="sm"
          variant={option === theme ? 'primary' : 'secondary'}
          onPress={() => chooseTheme(option)}
          aria-pressed={option === theme}
        >
          {themeLabels[option]()}
        </Button>
      ))}
    </div>
  )
}
