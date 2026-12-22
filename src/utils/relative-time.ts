export function formatDaysAgo(days: number, locale: string) {
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(
    -days,
    'day',
  )
}
