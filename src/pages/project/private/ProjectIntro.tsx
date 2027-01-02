import { FolderGit2, Globe } from 'lucide-react'

import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { projectNumber } from '#/content/projects'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

const kindLabels = {
  personal: m.project_kind_personal,
  client: m.project_kind_client,
  school: m.project_kind_school,
}

function Eyebrow({ project }: { project: Project }) {
  const parts = [
    projectNumber(project.slug),
    project.featured === 'main' ? m.project_page_featured() : undefined,
    kindLabels[project.kind](),
  ].filter(Boolean)

  return (
    <span className="font-mono text-sm text-accent">{parts.join(' · ')}</span>
  )
}

function ProjectLinks({ links }: { links: Project['links'] }) {
  if (!links.repository && !links.website) return null

  return (
    <div className="flex w-full flex-col gap-2.5 pt-1 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3 sm:pt-2">
      {links.repository && (
        <Button href={links.repository} className="h-11 px-5">
          <FolderGit2 aria-hidden className="size-4" />
          {m.project_page_code()}
        </Button>
      )}
      {links.website && (
        <Button href={links.website} variant="secondary" className="h-11 px-5">
          <Globe aria-hidden className="size-4 text-muted-foreground" />
          {m.project_page_website()}
        </Button>
      )}
    </div>
  )
}

export function ProjectIntro({ project }: { project: Project }) {
  return (
    <section
      aria-labelledby="project-title"
      className="flex min-w-0 flex-col items-start gap-4.5 pt-2 sm:gap-5 sm:pt-6"
    >
      <Eyebrow project={project} />
      <Heading.H1
        id="project-title"
        className="max-w-full text-[40px] leading-[1.06] tracking-[-0.035em] sm:text-[56px]"
      >
        {project.title}
      </Heading.H1>
      <Text tone="muted" className="max-w-[54ch] text-[17px] sm:text-[19px]">
        {project.summary()}
      </Text>
      <ProjectLinks links={project.links} />
    </section>
  )
}
