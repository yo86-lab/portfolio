import { useState } from 'react'
import { useRouteContext } from '@tanstack/react-router'
import { Settings } from 'lucide-react'

import { LocaleMenuSection } from '#/components/settings/private/LocaleMenuSection'
import { ThemeMenuSection } from '#/components/settings/private/ThemeMenuSection'
import { Button } from '#/components/ui/Button'
import { Menu, MenuSeparator, MenuTrigger } from '#/components/ui/Menu'
import { Tooltip } from '#/components/ui/Tooltip'
import { m } from '#/paraglide/messages'
import { saveTheme } from '#/utils/theme'
import type { Theme } from '#/utils/theme'

export function SettingsMenu() {
  const { theme: initialTheme } = useRouteContext({ from: '__root__' })
  const [theme, setTheme] = useState(initialTheme)

  const chooseTheme = (nextTheme: Theme) => {
    saveTheme(document, nextTheme)
    setTheme(nextTheme)
  }

  return (
    <MenuTrigger>
      <Tooltip content={m.settings_label()}>
        <Button variant="ghost" size="icon-md" aria-label={m.settings_label()}>
          <Settings aria-hidden />
        </Button>
      </Tooltip>
      <Menu aria-label={m.settings_label()} placement="bottom end">
        <LocaleMenuSection />
        <MenuSeparator />
        <ThemeMenuSection theme={theme} onThemeChange={chooseTheme} />
      </Menu>
    </MenuTrigger>
  )
}
