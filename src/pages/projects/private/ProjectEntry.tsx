import { Check, FolderGit2, Globe } from 'lucide-react'

import { CoverImage } from '#/components/shared/CoverImage'
import { Badge } from '#/components/ui/Badge'
import { Heading } from '#/components/ui/Heading'
import { Link } from '#/components/ui/Link'
import { Text } from '#/components/ui/Text'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'
import { getLocale } from '#/paraglide/runtime'
import { cn } from '#/utils/cn'
import { formatPeriod } from '#/utils/period'

function StatusBadge({ status }: { status: Project['status'] }) {
  if (status === 'in-development') {
    return (
      <Badge
        tone="accent"
        className="gap-1.5"
        icon={<span aria-hidden className="size-1.5 rounded-full bg-accent" />}
        value={m.project_status_in_development()}
      />
    )
  }

  return (
    <Badge
      className="gap-1.5"
      icon={<Check aria-hidden className="size-3" strokeWidth={2.5} />}
      value={m.project_status_live()}
    />
  )
}

function Period({ project }: { project: Project }) {
  return (
    <span
      className={cn(
        'font-mono text-[13px] sm:whitespace-nowrap',
        project.status === 'in-development'
          ? 'text-accent'
          : 'text-muted-foreground',
      )}
    >
      {formatPeriod(
        project.start,
        project.end,
        getLocale(),
        m.project_page_ongoing(),
      )}
    </span>
  )
}

const externalLinkStyles =
  'relative z-1 inline-flex min-h-11 items-center gap-1.5 rounded-control px-2.5 text-sm font-medium text-foreground data-hovered:bg-foreground/5'

function ExternalLinks({ project }: { project: Project }) {
  const { website, repository } = project.links

  if (!website && !repository) return null

  return (
    <span className="-mr-2.5 inline-flex sm:mr-0 sm:-ml-2.5">
      {website && (
        <Link href={website} variant="plain" className={externalLinkStyles}>
          <Globe aria-hidden className="size-4 text-muted-foreground" />
          {m.project_list_website()}
          <span className="sr-only"> {project.title}</span>
        </Link>
      )}
      {repository && (
        <Link href={repository} variant="plain" className={externalLinkStyles}>
          <FolderGit2 aria-hidden className="size-4 text-muted-foreground" />
          {m.project_list_code()}
          <span className="sr-only"> {project.title}</span>
        </Link>
      )}
    </span>
  )
}

const imageSlots = [
  { minWidth: '40rem', width: '10.5rem', ratio: 8 / 5 },
  { width: '6rem', ratio: 8 / 5 },
]

interface ProjectEntryProps {
  project: Project
  last: boolean
}

export function ProjectEntry({ project, last }: ProjectEntryProps) {
  const titleId = `project-${project.slug}`

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        'group relative grid grid-cols-[minmax(0,1fr)_6rem] gap-x-3.5 gap-y-2.5 pt-4.5 pb-3 [grid-template-areas:"head_image"_"summary_summary"_"meta_meta"] sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-x-7 sm:gap-y-1.5 sm:pt-6 sm:pb-4 sm:[grid-template-areas:"image_head"_"image_summary"_"image_meta"]',
        !last && 'border-b border-border',
      )}
    >
      <CoverImage
        src={project.image.src}
        alt={project.image.alt()}
        slots={imageSlots}
        className="aspect-8/5 w-full rounded-control border border-border bg-surface object-cover object-top-left [grid-area:image]"
      />
      <div className="flex min-w-0 flex-col gap-1 [grid-area:head] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1.5">
        <span className="sm:hidden">
          <Period project={project} />
        </span>
        <Heading.H3
          id={titleId}
          className="text-lg/snug font-semibold tracking-[-0.01em] sm:text-xl"
        >
          <Link
            to="/projects/$slug"
            params={{ slug: project.slug }}
            variant="plain"
            className="decoration-accent underline-offset-4 group-hover:underline after:absolute after:inset-0 after:rounded-control after:outline-offset-2 after:outline-accent data-focus-visible:outline-none data-focus-visible:after:outline-2"
          >
            {project.title}
          </Link>
        </Heading.H3>
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 sm:contents">
          <StatusBadge status={project.status} />
          {project.featured === 'main' && (
            <span className="font-mono text-xs text-accent">
              {m.project_page_featured()}
            </span>
          )}
        </span>
        <span className="ml-auto max-sm:hidden">
          <Period project={project} />
        </span>
      </div>
      <Text
        tone="muted"
        className="max-w-[68ch] text-[15px] [grid-area:summary]"
      >
        {project.summary()}
      </Text>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 [grid-area:meta] sm:justify-start sm:gap-x-4">
        <span className="font-mono text-xs text-muted-foreground">
          {project.stack.join(' · ')}
        </span>
        <ExternalLinks project={project} />
      </div>
    </article>
  )
}
