import { Monitor, Moon, Sun } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Selection } from 'react-aria-components'

import { Menu } from '#/components/ui/Menu'
import { m } from '#/paraglide/messages'
import { parseTheme, themes } from '#/utils/theme'
import type { Theme } from '#/utils/theme'

const themeOptions: Record<Theme, { label: () => string; Icon: LucideIcon }> = {
  system: { label: m.theme_system, Icon: Monitor },
  light: { label: m.theme_light, Icon: Sun },
  dark: { label: m.theme_dark, Icon: Moon },
}

interface ThemeMenuSectionProps {
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

export function ThemeMenuSection({
  theme,
  onThemeChange,
}: ThemeMenuSectionProps) {
  const chooseTheme = (keys: Selection) => {
    const [selectedKey] = keys === 'all' ? [] : keys

    onThemeChange(parseTheme(selectedKey))
  }

  return (
    <Menu.Section
      title={m.theme_label()}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[theme]}
      onSelectionChange={chooseTheme}
    >
      {themes.map((option) => {
        const { label, Icon } = themeOptions[option]

        return (
          <Menu.Item key={option} id={option} textValue={label()}>
            <Icon aria-hidden className="size-4 text-muted-foreground" />
            {label()}
          </Menu.Item>
        )
      })}
    </Menu.Section>
  )
}
