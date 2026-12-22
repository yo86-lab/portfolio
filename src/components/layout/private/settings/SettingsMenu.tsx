import { useState } from 'react'
import { useRouteContext } from '@tanstack/react-router'
import { Settings } from 'lucide-react'

import { LocaleMenuSection } from '#/components/layout/private/settings/LocaleMenuSection'
import { ThemeMenuSection } from '#/components/layout/private/settings/ThemeMenuSection'
import { Button } from '#/components/ui/Button'
import { Menu } from '#/components/ui/Menu'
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
    <Menu.Trigger>
      <Tooltip content={m.common_settings_label()}>
        <Button
          variant="ghost"
          size="icon-lg"
          className="md:size-8 md:[&_svg]:size-4"
          aria-label={m.common_settings_label()}
        >
          <Settings aria-hidden />
        </Button>
      </Tooltip>
      <Menu aria-label={m.common_settings_label()} placement="bottom end">
        <LocaleMenuSection />
        <Menu.Separator />
        <ThemeMenuSection theme={theme} onThemeChange={chooseTheme} />
      </Menu>
    </Menu.Trigger>
  )
}
