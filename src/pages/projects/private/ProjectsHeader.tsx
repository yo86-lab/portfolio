import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { projects } from '#/content/projects'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

function countByStatus(status: Project['status']) {
  return projects.filter((project) => project.status === status).length
}

export function ProjectsHeader() {
  return (
    <section
      aria-labelledby="projects-title"
      className="flex flex-col items-start gap-4 pt-6 pb-10 md:gap-5 md:pt-16 md:pb-18"
    >
      <Heading.H1
        id="projects-title"
        className="text-[40px] leading-[1.08] tracking-[-0.035em] md:text-[52px] md:tracking-[-0.03em]"
      >
        {m.project_list_title()}
      </Heading.H1>
      <Text tone="muted" className="max-w-[56ch] text-[17px] md:text-[19px]">
        {m.project_list_intro()}
      </Text>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono text-[13px] text-muted-foreground md:gap-x-4">
        <span className="text-foreground">
          {m.project_list_count({ count: projects.length })}
        </span>
        <span aria-hidden className="text-border">
          ·
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-1.75 rounded-full bg-accent" />
          {m.project_list_in_development_count({
            count: countByStatus('in-development'),
          })}
        </span>
        <span aria-hidden className="text-border">
          ·
        </span>
        <span>
          {m.project_list_live_count({ count: countByStatus('live') })}
        </span>
      </p>
    </section>
  )
}
