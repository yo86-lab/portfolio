import type { ReactNode } from 'react'

import { Badge } from '#/components/ui/Badge'
import { Card } from '#/components/ui/Card'
import { Heading } from '#/components/ui/Heading'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'
import { getLocale } from '#/paraglide/runtime'
import { cn } from '#/utils/cn'
import { formatPeriod } from '#/utils/period'

const statusLabels = {
  'in-development': m.project_status_in_development,
  live: m.project_status_live,
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-baseline gap-3 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px]">{children}</dd>
    </div>
  )
}

interface ProjectFactsProps {
  project: Project
  className?: string
}

export function ProjectFacts({ project, className }: ProjectFactsProps) {
  return (
    <Card
      role="complementary"
      aria-labelledby="facts-title"
      className={cn(
        'flex flex-col gap-4 p-5 sm:gap-4.5 sm:p-6 lg:shadow-[0_24px_48px_-24px_--alpha(var(--color-foreground)/22%)]',
        className,
      )}
    >
      <Heading.H2
        id="facts-title"
        className="font-mono text-[13px] font-medium text-muted-foreground"
      >
        <span aria-hidden>{'// '}</span>
        {m.project_page_facts()}
      </Heading.H2>
      <dl className="flex flex-col gap-2.5 sm:gap-3">
        <Fact label={m.project_page_role()}>{project.role()}</Fact>
        <Fact label={m.project_page_period()}>
          {formatPeriod(
            project.start,
            project.end,
            getLocale(),
            m.project_page_ongoing(),
          )}
        </Fact>
        <Fact label={m.project_page_status()}>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-1.75 rounded-full bg-accent" />
            {statusLabels[project.status]()}
          </span>
        </Fact>
      </dl>
      <div className="h-px bg-border" />
      <div className="flex flex-col gap-2.5">
        <span id="stack-title" className="text-[13px] text-muted-foreground">
          {m.project_page_stack()}
        </span>
        <ul aria-labelledby="stack-title" className="flex flex-wrap gap-1.5">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Badge value={tech} className="text-foreground" />
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
