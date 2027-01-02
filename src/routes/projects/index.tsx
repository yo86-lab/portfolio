import { createFileRoute } from '@tanstack/react-router'

import { projectsSeo } from '#/content/seo'
import { ProjectsPage } from '#/pages/projects'
import { getLocale } from '#/paraglide/runtime'
import { pageHead } from '#/utils/page-head'

export const Route = createFileRoute('/projects/')({
  head: ({ match }) =>
    pageHead({
      ...projectsSeo(),
      locale: getLocale(),
      siteUrl: match.context.siteUrl,
    }),
  component: ProjectsPage,
})
