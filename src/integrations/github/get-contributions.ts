import * as Sentry from '@sentry/tanstackstart-react'
import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'

import { env } from '#/env'
import {
  createContributionsLoader,
  fetchContributions,
} from '#/integrations/github/contributions'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'

const cacheTtlMs = 60 * 60 * 1000

const loadContributions = createContributionsLoader({
  load: (token) => fetchContributions(token),
  report: captureErrorOnce,
  ttlMs: cacheTtlMs,
})

export const getContributions = createServerFn({ method: 'GET' }).handler(() =>
  Sentry.startSpan({ name: 'Fetching GitHub contributions' }, () =>
    loadContributions(env.GITHUB_TOKEN),
  ),
)

export const contributionsQueryOptions = queryOptions({
  queryKey: ['github', 'contributions'],
  queryFn: () => getContributions(),
  staleTime: cacheTtlMs,
})
