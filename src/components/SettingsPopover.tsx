import { useId } from 'react'
import { Settings } from 'lucide-react'

import { LocaleSwitcher } from '#/components/LocaleSwitcher'
import { ThemeSwitcher } from '#/components/ThemeSwitcher'
import { Button } from '#/components/ui/Button'
import { Popover, PopoverTrigger } from '#/components/ui/Popover'
import { Text } from '#/components/ui/Text'
import { Tooltip } from '#/components/ui/Tooltip'
import { m } from '#/paraglide/messages'

export function SettingsPopover() {
  const languageLabelId = useId()
  const themeLabelId = useId()

  return (
    <PopoverTrigger>
      <Tooltip content={m.settings_label()}>
        <Button variant="ghost" size="icon" aria-label={m.settings_label()}>
          <Settings aria-hidden className="size-4" />
        </Button>
      </Tooltip>
      <Popover aria-label={m.settings_label()} placement="bottom end">
        <div className="grid grid-cols-[auto_auto] items-center justify-items-start gap-x-4 gap-y-3">
          <Text id={languageLabelId} size="sm" tone="muted">
            {m.language_label()}
          </Text>
          <LocaleSwitcher aria-labelledby={languageLabelId} />
          <Text id={themeLabelId} size="sm" tone="muted">
            {m.theme_label()}
          </Text>
          <ThemeSwitcher aria-labelledby={themeLabelId} />
        </div>
      </Popover>
    </PopoverTrigger>
  )
}
