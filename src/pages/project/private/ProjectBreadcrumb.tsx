import { ArrowLeft } from 'lucide-react'

import { Link } from '#/components/ui/Link'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

export function ProjectBreadcrumb({ project }: { project: Project }) {
  return (
    <nav
      aria-label={m.project_page_breadcrumb()}
      className="flex items-center gap-2.5 text-sm text-muted-foreground"
    >
      <Link
        to="/projects"
        variant="subtle"
        className="inline-flex min-h-11 items-center gap-1.5"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {m.project_page_all()}
      </Link>
      <span aria-hidden className="text-border max-sm:hidden">
        /
      </span>
      <span aria-current="page" className="font-mono text-[13px] max-sm:hidden">
        {project.slug}
      </span>
    </nav>
  )
}
