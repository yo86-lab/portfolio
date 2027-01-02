import { z } from '#/utils/zod'

import type { Locale } from '#/paraglide/runtime'

export type Message = (
  inputs?: Record<string, never>,
  options?: { locale?: Locale },
) => string

export const message = z.custom<Message>((value) => typeof value === 'function')

export function english(content: Message | string) {
  return typeof content === 'string' ? content : content({}, { locale: 'en' })
}

export const text = z.string().trim().min(1)

export const httpsUrl = z.url({ protocol: /^https$/ })

export const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

export const yearMonth = z.string().regex(/^\d{4}-(?:0[1-9]|1[0-2])$/)

export const year = z.number().int().min(1900).max(2100)

export function hasDuplicates(values: readonly string[]) {
  return new Set(values).size !== values.length
}
