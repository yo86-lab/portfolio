import { ArrowLeft, ArrowRight } from 'lucide-react'

import { Link } from '#/components/ui/Link'
import { nextProject, projectNumber } from '#/content/projects'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

export function NextProject({ project }: { project: Project }) {
  const next = nextProject(project.slug)

  return (
    <nav
      aria-label={m.project_page_other()}
      className="flex flex-col gap-3 pb-16 sm:grid sm:grid-cols-2 sm:gap-6 sm:pb-28"
    >
      <Link
        to="/projects/$slug"
        params={{ slug: next.slug }}
        variant="plain"
        className="flex items-center justify-between gap-4 rounded-card border border-border bg-surface p-5 data-hovered:border-foreground/25 sm:order-2 sm:min-h-30 sm:flex-col-reverse sm:items-end sm:p-6 sm:text-right"
      >
        <span className="flex flex-col gap-0.5 sm:gap-1">
          <span className="font-mono text-xs text-muted-foreground">
            {m.project_page_next()} · {projectNumber(next.slug)}
          </span>
          <span className="text-[17px] font-semibold tracking-[-0.01em] sm:text-[19px]">
            {next.title}
          </span>
        </span>
        <ArrowRight aria-hidden className="size-5 flex-none text-accent" />
      </Link>
      <Link
        to="/projects"
        variant="plain"
        className="flex min-h-14 items-center justify-center gap-2 rounded-card border-[1.5px] border-dashed border-border font-medium data-hovered:border-accent data-hovered:text-accent sm:min-h-30 sm:flex-col sm:items-start sm:justify-between sm:p-6"
      >
        <ArrowLeft aria-hidden className="size-4 sm:size-5" />
        <span className="sm:text-[19px] sm:tracking-[-0.01em]">
          {m.project_page_all()}
        </span>
      </Link>
    </nav>
  )
}
