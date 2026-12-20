import { ES, FR, GB } from 'country-flag-icons/react/3x2'
import type { Key, ToggleButtonGroupProps } from 'react-aria-components'

import {
  ToggleButton,
  ToggleButtonGroup,
} from '#/components/ui/ToggleButtonGroup'
import { Tooltip } from '#/components/ui/Tooltip'
import { m } from '#/paraglide/messages'
import { getLocale, isLocale, locales, setLocale } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'
import { localeName } from '#/utils/locale'

const flags: Record<Locale, typeof GB> = { en: GB, fr: FR, es: ES }

function chooseLocale(keys: Set<Key>) {
  const [selectedKey] = keys

  if (isLocale(selectedKey)) {
    void setLocale(selectedKey)
  }
}

export function LocaleSwitcher({
  'aria-labelledby': ariaLabelledBy,
}: Pick<ToggleButtonGroupProps, 'aria-labelledby'>) {
  return (
    <ToggleButtonGroup
      aria-label={m.language_label()}
      aria-labelledby={ariaLabelledBy}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[getLocale()]}
      onSelectionChange={chooseLocale}
    >
      {locales.map((locale) => {
        const Flag = flags[locale]
        const name = localeName(locale)

        return (
          <Tooltip key={locale} content={name}>
            <ToggleButton id={locale} lang={locale} aria-label={name}>
              <Flag aria-hidden className="h-3 w-auto rounded-xs" />
            </ToggleButton>
          </Tooltip>
        )
      })}
    </ToggleButtonGroup>
  )
}
