import * as Sentry from '@sentry/tanstackstart-react'
import { queryOptions } from '@tanstack/react-query'
import { createServerFn } from '@tanstack/react-start'

import { loadContributions } from '#/integrations/github/load-contributions.server'

export const getContributions = createServerFn({ method: 'GET' }).handler(() =>
  Sentry.startSpan({ name: 'Fetching GitHub contributions' }, () =>
    loadContributions(),
  ),
)

export const contributionsQueryOptions = queryOptions({
  queryKey: ['github', 'contributions'],
  queryFn: () => getContributions(),
})
