import { createFileRoute, notFound } from '@tanstack/react-router'

import { findProject } from '#/content/projects'
import { projectSeo } from '#/content/seo'
import { ProjectPage } from '#/pages/project'
import { getLocale } from '#/paraglide/runtime'
import { notFoundHead, pageHead } from '#/utils/page-head'

export const Route = createFileRoute('/projects/$slug')({
  loader: ({ params }) => {
    if (!findProject(params.slug)) throw notFound()
  },
  head: ({ params, match }) => {
    const project = findProject(params.slug)

    return project
      ? pageHead({
          ...projectSeo(project),
          locale: getLocale(),
          siteUrl: match.context.siteUrl,
        })
      : notFoundHead()
  },
  component: function ProjectRoute() {
    const { slug } = Route.useParams()
    const project = findProject(slug)

    return project ? <ProjectPage project={project} /> : null
  },
})
