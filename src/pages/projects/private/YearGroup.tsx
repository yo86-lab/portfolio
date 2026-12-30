import { ProjectEntry } from '#/pages/projects/private/ProjectEntry'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'

interface YearGroupProps {
  year: string
  projects: Project[]
}

export function YearGroup({ year, projects }: YearGroupProps) {
  return (
    <section
      aria-labelledby={`year-${year}`}
      className="flex flex-col gap-5 md:grid md:grid-cols-[10rem_minmax(0,1fr)] md:items-start md:gap-12"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3 md:sticky md:top-6 md:flex-col md:justify-start md:gap-1 md:border-none md:pb-0">
        <h2
          id={`year-${year}`}
          className="font-mono text-[32px] leading-none font-medium tracking-heading md:text-[40px]"
        >
          {year}
        </h2>
        <span className="font-mono text-[13px] text-muted-foreground">
          {m.project_list_count({ count: projects.length })}
        </span>
      </div>
      <ol className="ml-1 flex flex-col border-l border-border pt-1 pb-2 md:ml-0 md:pt-0">
        {projects.map((project, index) => (
          <li key={project.slug} className="relative pl-5 md:pl-8">
            <span
              aria-hidden
              className={cn(
                'absolute top-6.5 -left-1.25 size-2.25 rounded-full md:top-8',
                project.status === 'in-development'
                  ? 'bg-accent'
                  : 'bg-background shadow-[inset_0_0_0_2px_var(--color-muted-foreground)]',
              )}
            />
            <ProjectEntry
              project={project}
              last={index === projects.length - 1}
            />
          </li>
        ))}
      </ol>
    </section>
  )
}
