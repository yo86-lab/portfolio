import { createFileRoute } from '@tanstack/react-router'

import { homeSeo } from '#/content/seo'
import { contributionsQueryOptions } from '#/integrations/github/get-contributions'
import { HomePage } from '#/pages/home'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'
import { homeStructuredData } from '#/utils/structured-data'

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(contributionsQueryOptions)
  },
  head: ({ match }) => {
    const options = { locale: getLocale(), siteUrl: match.context.siteUrl }

    return pageHead({
      ...homeSeo(),
      ...options,
      structuredData: homeStructuredData(options),
    })
  },
  component: HomePage,
})
