import { z } from '#/utils/zod'

export const themes = ['system', 'light', 'dark'] as const

export type Theme = (typeof themes)[number]

export const themeCookieName = 'theme'

const themeSchema = z.enum(themes).catch('system')

const oneYearInSeconds = 60 * 60 * 24 * 365

export function parseTheme(value: unknown): Theme {
  return themeSchema.parse(value)
}

export function readThemeCookie(cookieHeader: string): Theme {
  const prefix = `${themeCookieName}=`
  const cookie = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))

  return parseTheme(cookie?.slice(prefix.length))
}

export function serializeThemeCookie(theme: Theme) {
  return `${themeCookieName}=${theme}; Path=/; Max-Age=${oneYearInSeconds}; SameSite=Lax`
}

export function themeAttribute(theme: Theme) {
  return theme === 'system' ? undefined : theme
}

interface ThemeDocument {
  cookie: string
  documentElement: Pick<Element, 'setAttribute' | 'removeAttribute'>
}

export function saveTheme(themeDocument: ThemeDocument, theme: Theme) {
  themeDocument.cookie = serializeThemeCookie(theme)

  const attribute = themeAttribute(theme)

  if (attribute) {
    themeDocument.documentElement.setAttribute('data-theme', attribute)
  } else {
    themeDocument.documentElement.removeAttribute('data-theme')
  }
}
