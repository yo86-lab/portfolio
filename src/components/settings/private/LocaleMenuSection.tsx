import { ES, FR, GB } from 'country-flag-icons/react/3x2'
import type { Selection } from 'react-aria-components'

import { MenuItem, MenuSection } from '#/components/ui/Menu'
import { m } from '#/paraglide/messages'
import { getLocale, isLocale, locales, setLocale } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'
import { localeName } from '#/utils/locale'

const flags: Record<Locale, typeof GB> = { en: GB, fr: FR, es: ES }

function chooseLocale(keys: Selection) {
  const [selectedKey] = keys === 'all' ? [] : keys

  if (isLocale(selectedKey)) {
    void setLocale(selectedKey)
  }
}

export function LocaleMenuSection() {
  return (
    <MenuSection
      title={m.language_label()}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[getLocale()]}
      onSelectionChange={chooseLocale}
    >
      {locales.map((locale) => {
        const Flag = flags[locale]
        const name = localeName(locale)

        return (
          <MenuItem key={locale} id={locale} lang={locale} textValue={name}>
            <Flag aria-hidden className="h-auto w-4 rounded-xs" />
            {name}
          </MenuItem>
        )
      })}
    </MenuSection>
  )
}
