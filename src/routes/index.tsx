import { createFileRoute } from '@tanstack/react-router'

import { homeSeo } from '#/content/seo'
import { contributionsQueryOptions } from '#/integrations/github/get-contributions'
import { HomePage } from '#/pages/home'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(contributionsQueryOptions)
  },
  head: ({ match }) =>
    pageHead({
      ...homeSeo(),
      locale: getLocale(),
      siteUrl: match.context.siteUrl,
    }),
  component: HomePage,
})
