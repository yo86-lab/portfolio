import { createFileRoute, notFound } from '@tanstack/react-router'

import { findProject } from '#/content/projects'
import { ProjectPage } from '#/pages/ProjectPage'

export const Route = createFileRoute('/projects/$slug')({
  loader: ({ params }) => {
    if (!findProject(params.slug)) throw notFound()
  },
  component: function ProjectRoute() {
    const { slug } = Route.useParams()
    const project = findProject(slug)

    return project ? <ProjectPage project={project} /> : null
  },
})
