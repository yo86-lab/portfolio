import { ProjectsHeader } from '#/pages/projects/private/ProjectsHeader'
import { YearGroup } from '#/pages/projects/private/YearGroup'
import { ContactBand } from '#/components/shared/ContactBand'
import { Container } from '#/components/ui/Container'
import { projectsByYear } from '#/content/projects'
import { m } from '#/paraglide/messages'

export function ProjectsPage() {
  return (
    <Container>
      <ProjectsHeader />
      <div className="flex flex-col gap-16 pb-16 md:gap-24 md:pb-28">
        {projectsByYear().map((group) => (
          <YearGroup key={group.year} {...group} />
        ))}
      </div>
      <ContactBand
        title={m.project_contact_title()}
        description={m.project_contact_description()}
        secondary="email"
      />
    </Container>
  )
}
