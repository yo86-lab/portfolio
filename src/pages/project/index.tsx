import { PlaceholderPage } from '#/components/shared/PlaceholderPage'
import type { Project } from '#/content/projects'

interface ProjectPageProps {
  project: Project
}

export function ProjectPage({ project }: ProjectPageProps) {
  return <PlaceholderPage title={project.title} />
}
