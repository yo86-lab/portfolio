import type { ReactNode } from 'react'

import { ProjectChoices } from '#/pages/project/private/sections/private/ProjectChoices'
import { ProjectContext } from '#/pages/project/private/sections/private/ProjectContext'
import { ProjectFeatures } from '#/pages/project/private/sections/private/ProjectFeatures'
import { ProjectScreenshots } from '#/pages/project/private/sections/private/ProjectScreenshots'
import { ProjectTakeaway } from '#/pages/project/private/sections/private/ProjectTakeaway'
import { TableOfContents } from '#/pages/project/private/sections/private/TableOfContents'
import { Heading } from '#/components/ui/Heading'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'
import { tv } from '#/utils/tv'

export interface PageSection {
  id: string
  label: string
  title: string
  content: ReactNode
  spacing?: 'tight'
}

const sectionStyles = tv({
  base: 'flex scroll-mt-6 flex-col',
  variants: {
    spacing: {
      default: 'gap-6 sm:gap-7',
      tight: 'gap-4 sm:gap-6',
    },
  },
  defaultVariants: {
    spacing: 'default',
  },
})

function pageSections(project: Project): PageSection[] {
  const sections: (PageSection | undefined)[] = [
    {
      id: 'context',
      label: m.project_page_context_label(),
      title: m.project_page_context_title(),
      content: <ProjectContext paragraphs={project.context} />,
    },
    {
      id: 'features',
      label: m.project_page_features_label(),
      title: m.project_page_features_title(),
      content: <ProjectFeatures features={project.features} />,
    },
    {
      id: 'choices',
      label: m.project_page_choices_label(),
      title: m.project_page_choices_title(),
      content: <ProjectChoices choices={project.choices} />,
    },
    project.screenshots && {
      id: 'screenshots',
      label: m.project_page_screenshots_label(),
      title: m.project_page_screenshots_title(),
      content: <ProjectScreenshots screenshots={project.screenshots} />,
    },
    {
      id: 'takeaway',
      label: m.project_page_takeaway_label(),
      title: m.project_page_takeaway_title(),
      spacing: 'tight',
      content: (
        <ProjectTakeaway takeaway={project.takeaway} next={project.next} />
      ),
    },
  ]

  return sections.filter((section) => section !== undefined)
}

export function ProjectSections({ project }: { project: Project }) {
  const sections = pageSections(project)

  return (
    <div className="flex flex-wrap items-start gap-x-20 gap-y-12 pt-16 pb-18 sm:pt-24 sm:pb-28">
      <TableOfContents sections={sections} />
      <article className="flex max-w-190 min-w-0 flex-[1_1_37.5rem] flex-col gap-16 sm:gap-22">
        {sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-title`}
            className={sectionStyles({ spacing: section.spacing })}
          >
            <Heading.H2
              id={`${section.id}-title`}
              className="text-[26px] leading-tight tracking-heading sm:text-[32px]"
            >
              {section.title}
            </Heading.H2>
            {section.content}
          </section>
        ))}
      </article>
    </div>
  )
}
