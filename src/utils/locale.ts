export function capitalize(text: string, locale: string) {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
}

export function localeName(locale: string) {
  const name = new Intl.DisplayNames([locale], {
    type: 'language',
    fallback: 'none',
  }).of(locale)

  if (name === undefined) {
    return locale
  }

  return capitalize(name, locale)
}
