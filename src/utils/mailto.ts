interface MailtoFields {
  subject?: string
  body?: string
}

const encodeField = (value: string) =>
  encodeURIComponent(value.replace(/\r?\n/g, '\r\n'))

export function mailtoHref(email: string, fields: MailtoFields = {}) {
  const query = Object.entries(fields)
    .filter((field): field is [string, string] => Boolean(field[1]))
    .map(([name, value]) => `${name}=${encodeField(value)}`)
    .join('&')

  return query ? `mailto:${email}?${query}` : `mailto:${email}`
}
