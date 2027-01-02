import { ProjectBreadcrumb } from '#/pages/project/private/ProjectBreadcrumb'
import { NextProject } from '#/pages/project/private/NextProject'
import { ProjectFacts } from '#/pages/project/private/ProjectFacts'
import { ProjectIntro } from '#/pages/project/private/ProjectIntro'
import { ProjectSections } from '#/pages/project/private/sections'
import { CoverImage } from '#/components/shared/CoverImage'
import { Container } from '#/components/ui/Container'
import type { Project } from '#/content/projects'

const imageSlots = [
  { minWidth: '72rem', width: '68rem', ratio: 2 },
  { minWidth: '40rem', width: 'calc(100vw - 4rem)', ratio: 2 },
  { width: 'calc(100vw - 3rem)', ratio: 4 / 3 },
]

interface ProjectPageProps {
  project: Project
}

export function ProjectPage({ project }: ProjectPageProps) {
  return (
    <Container className="pt-4 sm:pt-6">
      <ProjectBreadcrumb project={project} />
      <div className="grid gap-y-6 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:gap-x-16 lg:gap-y-14">
        <ProjectIntro project={project} />
        <CoverImage
          src={project.image.src}
          alt={project.image.alt()}
          slots={imageSlots}
          className="aspect-4/3 w-full rounded-card border border-border bg-foreground/4 object-cover object-top sm:aspect-2/1 lg:col-span-2"
        />
        <ProjectFacts
          project={project}
          className="lg:col-start-2 lg:row-start-1 lg:self-start"
        />
      </div>
      <ProjectSections project={project} />
      <NextProject project={project} />
    </Container>
  )
}
