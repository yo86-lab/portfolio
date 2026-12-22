import { Container } from '#/components/ui/Container'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

interface ProjectPageProps {
  project: Project
}

export function ProjectPage({ project }: ProjectPageProps) {
  return (
    <Container className="flex flex-col items-start gap-4 py-16 sm:py-24">
      <Heading.H1 size="display" className="leading-tight">
        {project.title}
      </Heading.H1>
      <Text tone="muted" size="lg">
        {m.placeholder_description()}
      </Text>
    </Container>
  )
}
