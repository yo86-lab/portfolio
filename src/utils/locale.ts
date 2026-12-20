export function localeName(locale: string) {
  const name = new Intl.DisplayNames([locale], {
    type: 'language',
    fallback: 'none',
  }).of(locale)

  if (name === undefined) {
    return locale
  }

  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
}
