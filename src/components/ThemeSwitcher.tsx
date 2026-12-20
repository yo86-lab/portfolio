import { useState } from 'react'
import { useRouteContext } from '@tanstack/react-router'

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
        <button
          key={option}
          type="button"
          onClick={() => chooseTheme(option)}
          aria-pressed={option === theme}
          className="cursor-pointer rounded-control border border-border px-3 py-1.5 text-sm aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
        >
          {themeLabels[option]()}
        </button>
      ))}
    </div>
  )
}
