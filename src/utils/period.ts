function toDate(yearMonth: string) {
  const [year, month] = yearMonth.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1))
}

function formatMonth(yearMonth: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toDate(yearMonth))
}

export function formatPeriod(
  start: string,
  end: string | undefined,
  locale: string,
  ongoing: string,
) {
  if (end === start) return formatMonth(start, locale)
  const last = end === undefined ? ongoing : formatMonth(end, locale)
  return `${formatMonth(start, locale)} – ${last}`
}
