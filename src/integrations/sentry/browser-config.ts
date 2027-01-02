export type SentryBrowserConfig = {
  dsn: string | undefined
  environment: string | undefined
}

export function sentryConfigAttributes({
  dsn,
  environment,
}: SentryBrowserConfig) {
  return dsn
    ? { 'data-sentry-dsn': dsn, 'data-sentry-environment': environment }
    : {}
}

export function readSentryConfig({
  sentryDsn,
  sentryEnvironment,
}: DOMStringMap): SentryBrowserConfig {
  return { dsn: sentryDsn, environment: sentryEnvironment }
}
