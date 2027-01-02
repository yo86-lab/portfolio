import { createFileRoute } from '@tanstack/react-router'

import { aboutSeo } from '#/content/seo'
import { AboutPage } from '#/pages/about'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'
import { aboutStructuredData } from '#/utils/structured-data'

export const Route = createFileRoute('/about')({
  head: ({ match }) => {
    const options = { locale: getLocale(), siteUrl: match.context.siteUrl }

    return pageHead({
      ...aboutSeo(),
      ...options,
      structuredData: aboutStructuredData(options),
    })
  },
  component: AboutPage,
})
