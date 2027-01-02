export const baseSecurityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': [
    'accelerometer',
    'camera',
    'display-capture',
    'geolocation',
    'gyroscope',
    'magnetometer',
    'microphone',
    'midi',
    'payment',
    'usb',
  ]
    .map((feature) => `${feature}=()`)
    .join(', '),
  'Cross-Origin-Opener-Policy': 'same-origin',
}

const oneYearInSeconds = 31_536_000

type RequestSecurityOptions = {
  nonce: string
  sentryDsn: string | undefined
  isProduction: boolean
  isDevServer: boolean
}

export function createNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return btoa(String.fromCharCode(...bytes))
}

export function contentSecurityPolicy({
  nonce,
  sentryDsn,
}: Pick<RequestSecurityOptions, 'nonce' | 'sentryDsn'>) {
  const sentryOrigins = sentryDsn ? [new URL(sentryDsn).origin] : []

  const directives = {
    'default-src': ["'self'"],
    'script-src': ["'self'", `'nonce-${nonce}'`],
    'style-src': ["'self'", `'nonce-${nonce}'`],
    'style-src-attr': ["'unsafe-inline'"],
    'img-src': ["'self'", 'data:'],
    'connect-src': ["'self'", ...sentryOrigins],
    'object-src': ["'none'"],
    'base-uri': ["'none'"],
    'form-action': ["'self'"],
    'frame-ancestors': ["'none'"],
  }

  return Object.entries(directives)
    .map(([name, sources]) => [name, ...sources].join(' '))
    .join('; ')
}

export function requestSecurityHeaders({
  nonce,
  sentryDsn,
  isProduction,
  isDevServer,
}: RequestSecurityOptions): Record<string, string> {
  return {
    ...(isDevServer
      ? {}
      : {
          'Content-Security-Policy': contentSecurityPolicy({
            nonce,
            sentryDsn,
          }),
        }),
    ...(isProduction
      ? { 'Strict-Transport-Security': `max-age=${oneYearInSeconds}` }
      : {}),
  }
}

export function withHeaders(
  response: Response,
  headers: Record<string, string>,
) {
  const merged = new Headers(response.headers)
  for (const [name, value] of Object.entries(headers)) merged.set(name, value)

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: merged,
  })
}
