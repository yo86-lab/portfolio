import type { ReactNode } from 'react'

import { ProjectChoices } from '#/pages/project/private/sections/private/ProjectChoices'
import { ProjectContext } from '#/pages/project/private/sections/private/ProjectContext'
import { ProjectFeatures } from '#/pages/project/private/sections/private/ProjectFeatures'
import { ProjectScreenshots } from '#/pages/project/private/sections/private/ProjectScreenshots'
import { ProjectTakeaway } from '#/pages/project/private/sections/private/ProjectTakeaway'
import { TableOfContents } from '#/pages/project/private/sections/private/TableOfContents'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

export interface PageSection {
  id: string
  label: string
  content: ReactNode
}

function pageSections(project: Project): PageSection[] {
  const sections: (PageSection | false | undefined)[] = [
    project.context && {
      id: 'context',
      label: m.project_page_context_label(),
      content: <ProjectContext paragraphs={project.context} />,
    },
    project.features && {
      id: 'features',
      label: m.project_page_features_label(),
      content: <ProjectFeatures features={project.features} />,
    },
    project.choices && {
      id: 'choices',
      label: m.project_page_choices_label(),
      content: <ProjectChoices choices={project.choices} />,
    },
    project.screenshots && {
      id: 'screenshots',
      label: m.project_page_screenshots_label(),
      content: <ProjectScreenshots screenshots={project.screenshots} />,
    },
    project.takeaway && {
      id: 'takeaway',
      label: m.project_page_takeaway_label(),
      content: (
        <ProjectTakeaway takeaway={project.takeaway} next={project.next} />
      ),
    },
  ]

  return sections.filter(
    (section) => section !== false && section !== undefined,
  )
}

export function ProjectSections({ project }: { project: Project }) {
  const sections = pageSections(project)

  if (sections.length === 0) return null

  return (
    <div className="flex flex-wrap items-start gap-x-20 gap-y-12 pt-16 pb-18 sm:pt-24 sm:pb-28">
      <TableOfContents sections={sections} />
      <article className="flex max-w-190 min-w-0 flex-[1_1_37.5rem] flex-col gap-16 sm:gap-22">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className="flex scroll-mt-6 flex-col gap-6 sm:gap-7"
          >
            {section.content}
          </section>
        ))}
      </article>
    </div>
  )
}
