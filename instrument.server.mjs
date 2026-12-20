import * as Sentry from '@sentry/tanstackstart-react'

const dsn = process.env.VITE_SENTRY_DSN

if (dsn) {
  Sentry.init({
    dsn,
    environment:
      process.env.VITE_SENTRY_ENVIRONMENT ||
      process.env.NODE_ENV ||
      'development',
    dataCollection: {
      userInfo: false,
      httpBodies: [],
    },
    tracesSampleRate: 0.1,
  })
}
