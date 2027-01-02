import { ArrowRight, Download } from 'lucide-react'

import { GitHubActivity } from '#/pages/home/private/at-a-glance/private/GitHubActivity'
import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Link } from '#/components/ui/Link'
import { experience } from '#/content/experience'
import type { ExperienceEntry } from '#/content/experience'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'

function period({ start, end }: ExperienceEntry) {
  if (end === undefined) return String(start)
  return `${start} – ${end === 'present' ? m.home_path_present() : end}`
}

export function AtAGlance() {
  return (
    <section
      aria-labelledby="path-title"
      className="grid gap-x-16 gap-y-7 pb-20 sm:pb-28 lg:grid-cols-2 lg:items-start"
    >
      <div className="flex min-w-0 flex-col gap-7">
        <Heading.H2 id="path-title" size="xl" className="leading-tight">
          {m.home_path_title()}
        </Heading.H2>
        <ol className="flex flex-col gap-6 border-l border-border">
          {experience.map((entry, index) => {
            const current = index === 0

            return (
              <li
                key={`${entry.start}-${index}`}
                className="relative flex flex-col gap-1 pl-7"
              >
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-1.5 -left-1.25 size-2.25 rounded-full',
                    current
                      ? 'bg-accent'
                      : 'bg-background inset-ring-2 inset-ring-muted-foreground',
                  )}
                />
                <span
                  className={cn(
                    'font-mono text-sm',
                    current ? 'text-accent' : 'text-muted-foreground',
                  )}
                >
                  {period(entry)}
                </span>
                <span className="text-lg font-semibold">
                  {entry.title()}
                  {entry.organization && ` · ${entry.organization()}`}
                </span>
                <span className="text-[15px] text-muted-foreground">
                  {entry.description()}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <GitHubActivity />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {site.resume && (
            <Button
              href={site.resume}
              download={site.resumeFileName}
              variant="secondary"
              className="h-11 px-4.5"
            >
              <Download aria-hidden className="size-4" />
              {m.home_path_cv()}
            </Button>
          )}
          <Link
            to="/about"
            variant="plain"
            className="inline-flex min-h-11 items-center gap-1.5 font-medium text-accent underline-offset-4 data-hovered:underline"
          >
            {m.home_path_about()}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
