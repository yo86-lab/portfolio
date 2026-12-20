import { useState } from 'react'
import { useRouteContext } from '@tanstack/react-router'
import { Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Key } from 'react-aria-components'

import {
  ToggleButton,
  ToggleButtonGroup,
} from '#/components/ui/ToggleButtonGroup'
import { m } from '#/paraglide/messages'
import { parseTheme, saveTheme, themes } from '#/utils/theme'
import type { Theme } from '#/utils/theme'

const themeOptions: Record<Theme, { label: () => string; Icon: LucideIcon }> = {
  system: { label: m.theme_system, Icon: Monitor },
  light: { label: m.theme_light, Icon: Sun },
  dark: { label: m.theme_dark, Icon: Moon },
}

export function ThemeSwitcher() {
  const { theme: initialTheme } = useRouteContext({ from: '__root__' })
  const [theme, setTheme] = useState(initialTheme)

  const chooseTheme = (keys: Set<Key>) => {
    const [selectedKey] = keys
    const nextTheme = parseTheme(selectedKey)

    saveTheme(document, nextTheme)
    setTheme(nextTheme)
  }

  return (
    <ToggleButtonGroup
      aria-label={m.theme_label()}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
      onSelectionChange={chooseTheme}
    >
      {themes.map((option) => {
        const { label, Icon } = themeOptions[option]

        return (
          <ToggleButton key={option} id={option} aria-label={label()}>
            <Icon aria-hidden className="size-4" />
          </ToggleButton>
        )
      })}
    </ToggleButtonGroup>
  )
}
