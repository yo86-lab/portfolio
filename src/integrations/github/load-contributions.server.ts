import { env } from '#/env'
import {
  createContributionsLoader,
  fetchContributions,
} from '#/integrations/github/contributions'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'

const minuteMs = 60 * 1000
const cacheTtlMs = 60 * minuteMs
const failureCacheTtlMs = minuteMs

const loader = createContributionsLoader({
  load: (token) => fetchContributions(token),
  report: captureErrorOnce,
  ttlMs: cacheTtlMs,
  failureTtlMs: failureCacheTtlMs,
})

export function loadContributions() {
  return loader(env.GITHUB_TOKEN)
}
