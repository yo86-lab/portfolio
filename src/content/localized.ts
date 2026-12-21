import { z } from 'zod'

import { locales } from '#/paraglide/runtime'
import type { Locale } from '#/paraglide/runtime'

export type Localized<T> = Record<Locale, T>

export function localized<T extends z.ZodType>(schema: T) {
  const shape = Object.fromEntries(
    locales.map((locale) => [locale, schema]),
  ) as Record<Locale, T>

  return z.strictObject(shape)
}

export function localize<T>(value: Localized<T>, locale: Locale): T {
  return value[locale]
}
