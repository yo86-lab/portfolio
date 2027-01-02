import { createFileRoute } from '@tanstack/react-router'

import { contactSeo } from '#/content/seo'
import { ContactPage } from '#/pages/contact'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'

export const Route = createFileRoute('/contact')({
  head: ({ match }) =>
    pageHead({
      ...contactSeo(),
      locale: getLocale(),
      siteUrl: match.context.siteUrl,
    }),
  component: ContactPage,
})
