import { createFileRoute } from '@tanstack/react-router'

import { aboutSeo } from '#/content/seo'
import { AboutPage } from '#/pages/about'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'

export const Route = createFileRoute('/about')({
  head: ({ match }) =>
    pageHead({
      ...aboutSeo(),
      locale: getLocale(),
      siteUrl: match.context.siteUrl,
    }),
  component: AboutPage,
})
