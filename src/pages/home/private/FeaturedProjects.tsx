import { ArrowRight, ArrowUpRight, FolderGit2 } from 'lucide-react'

import { CoverImage } from '#/components/shared/CoverImage'
import { Button, buttonStyles } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Link } from '#/components/ui/Link'
import { Text } from '#/components/ui/Text'
import { projects } from '#/content/projects'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

const mainImageSlots = [
  { minWidth: '72rem', width: '40.5rem', ratio: 16 / 10 },
  { minWidth: '54rem', width: '58vw', ratio: 16 / 10 },
  { width: 'calc(100vw - 3rem)', ratio: 16 / 10 },
]

const secondaryImageSlots = [
  { minWidth: '72rem', width: '21.5rem', ratio: 16 / 9 },
  { minWidth: '63.25rem', width: 'calc(33vw - 2.25rem)', ratio: 16 / 9 },
  { minWidth: '43rem', width: 'calc(50vw - 2.75rem)', ratio: 16 / 9 },
  { width: 'calc(100vw - 3rem)', ratio: 16 / 9 },
]

function rank(index: number) {
  return String(index + 1).padStart(2, '0')
}

function MainProject({ project }: { project: Project }) {
  return (
    <article className="flex flex-wrap overflow-hidden rounded-card border border-border bg-surface">
      <CoverImage
        src={project.image.src}
        alt={project.image.alt()}
        slots={mainImageSlots}
        className="aspect-16/10 min-w-0 flex-[7_1_30rem] border-border bg-foreground/4 object-cover object-top max-lg:border-b lg:border-r"
      />
      <div className="flex min-w-0 flex-[5_1_20rem] flex-col items-start justify-center gap-4 p-6 sm:p-10">
        <span className="font-mono text-sm text-accent">
          {rank(0)} · {m.home_projects_main_label()}
        </span>
        <Heading.H3 size="xl" className="leading-tight tracking-tight">
          {project.title}
        </Heading.H3>
        <Text tone="muted" size="lg">
          {project.summary()}
        </Text>
        <span className="font-mono text-xs text-muted-foreground">
          {project.stack.join(' · ')}
        </span>
        <div className="flex flex-wrap gap-2 pt-1">
          <Link
            to="/projects/$slug"
            params={{ slug: project.slug }}
            variant="plain"
            className="inline-flex min-h-11 items-center gap-1.5 pr-2 font-medium text-accent underline-offset-4 data-hovered:underline"
          >
            {m.home_projects_view()}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
          {project.links.repository && (
            <Link
              href={project.links.repository}
              variant="plain"
              className={buttonStyles({
                variant: 'secondary',
                className: 'h-11 rounded-control px-3.5 text-[15px]',
              })}
            >
              <FolderGit2 aria-hidden className="size-4" />
              {m.home_projects_code()}
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

function SecondaryProject({
  project,
  index,
}: {
  project: Project
  index: number
}) {
  return (
    <Link
      to="/projects/$slug"
      params={{ slug: project.slug }}
      variant="plain"
      className="flex flex-col overflow-hidden rounded-card border border-border bg-surface text-foreground data-hovered:border-foreground/25"
    >
      <CoverImage
        src={project.image.src}
        alt=""
        slots={secondaryImageSlots}
        loading="lazy"
        className="aspect-video w-full border-b border-border bg-foreground/4 object-cover object-top"
      />
      <span className="flex items-start gap-4 px-5.5 pt-5 pb-5.5">
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="font-mono text-xs text-muted-foreground">
            {rank(index)}
          </span>
          <Heading.H3 size="sm" className="leading-snug tracking-[-0.01em]">
            {project.title}
          </Heading.H3>
          <span className="text-[15px] text-muted-foreground">
            {project.summary()}
          </span>
        </span>
        <ArrowUpRight
          aria-hidden
          className="mt-1 size-4.5 flex-none text-accent"
        />
      </span>
    </Link>
  )
}

export function FeaturedProjects() {
  const main = projects.find((project) => project.featured === 'main')
  const secondary = projects.filter(
    (project) => project.featured === 'secondary',
  )

  return (
    <section
      aria-labelledby="projects-title"
      className="flex flex-col gap-8 pb-20 sm:pb-28"
    >
      <Heading.H2 id="projects-title" size="xl" className="leading-tight">
        {m.home_projects_title()}
      </Heading.H2>
      <div className="flex flex-col gap-6">
        {main && <MainProject project={main} />}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.75rem),1fr))] gap-6">
          {secondary.map((project, index) => (
            <SecondaryProject
              key={project.slug}
              project={project}
              index={index + 1}
            />
          ))}
          <div className="sm:px-6 sm:pt-6">
            <Button to="/projects" className="h-14 w-full px-8 text-lg">
              {m.home_projects_all()}
              <ArrowRight aria-hidden className="size-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
