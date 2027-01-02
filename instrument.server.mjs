import * as Sentry from '@sentry/tanstackstart-react'

const dsn = process.env.VITE_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.VITE_SENTRY_ENVIRONMENT || 'development',
    dataCollection: {
      userInfo: false,
      httpBodies: [],
      urlQueryParams: false,
      httpHeaders: { request: { deny: ['referer'] } },
      mcp: { inputs: false, outputs: false },
    },
    integrations: (defaults) =>
      defaults.filter(({ name }) => name !== 'Dedupe'),
    tracesSampleRate: 0.1,
    ignoreSpans: [{ attributes: { 'url.path': /^\/api\/health$/ } }],
  })
}
