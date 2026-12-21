import { useSuspenseQuery } from '@tanstack/react-query'

import { Link } from '#/components/ui/Link'
import { Text } from '#/components/ui/Text'
import { site } from '#/content/site'
import {
  activityMonths,
  recentActivityMonths,
  recentActivityWeeks,
} from '#/integrations/github/contributions'
import type {
  ContributionLevel,
  Contributions,
} from '#/integrations/github/contributions'
import { contributionsQueryOptions } from '#/integrations/github/get-contributions'
import { m } from '#/paraglide/messages'
import { getLocale } from '#/paraglide/runtime'
import { cn } from '#/utils/cn'
import { formatDaysAgo } from '#/utils/relative-time'

const levelClassNames: Record<ContributionLevel, string> = {
  0: 'bg-border',
  1: 'bg-accent/25',
  2: 'bg-accent/50',
  3: 'bg-accent/75',
  4: 'bg-accent',
}

const legendLevels: ContributionLevel[] = [0, 1, 2, 3, 4]

function Calendar({ contributions }: { contributions: Contributions }) {
  const { weeks, total, recentTotal, daysSinceLast, privatePercent } =
    contributions
  const firstRecentWeek = weeks.length - recentActivityWeeks

  return (
    <>
      <div
        role="img"
        aria-label={m.home_github_chart_label()}
        className="flex gap-0.75"
      >
        {weeks.map((week, index) => (
          <div
            key={week[0]?.date ?? index}
            className={cn(
              'flex flex-col gap-0.75',
              index < firstRecentWeek && 'max-sm:hidden',
            )}
          >
            {week.map((day) => (
              <span
                key={day.date}
                className={cn('size-3 rounded-xs', levelClassNames[day.level])}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-xs text-muted-foreground">
        <span className="max-sm:hidden">
          {m.home_github_total({ count: total, months: activityMonths })}
        </span>
        <span className="sm:hidden">
          {m.home_github_total({
            count: recentTotal,
            months: recentActivityMonths,
          })}
        </span>
        <span aria-hidden className="inline-flex items-center gap-0.75">
          {m.home_github_less()}
          {legendLevels.map((level, index) => (
            <span
              key={level}
              className={cn(
                'size-2.5 rounded-xs',
                index === 0 && 'ml-1',
                levelClassNames[level],
              )}
            />
          ))}
          <span className="ml-1">{m.home_github_more()}</span>
        </span>
      </div>
      <figcaption className="flex flex-col gap-1 border-t border-border pt-4">
        {daysSinceLast !== null && (
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-sm text-muted-foreground">
              {m.home_github_last()}
            </span>
            <span className="font-mono text-sm">
              {formatDaysAgo(daysSinceLast, getLocale())}
            </span>
          </span>
        )}
        <span className="font-mono text-xs text-muted-foreground">
          {m.home_github_private({ percent: privatePercent })}
        </span>
      </figcaption>
    </>
  )
}

export function GitHubActivity({ className }: { className?: string }) {
  const { data } = useSuspenseQuery(contributionsQueryOptions)
  const handle = new URL(site.github).pathname.slice(1)

  return (
    <figure
      className={cn(
        'm-0 flex min-w-0 flex-col gap-5 rounded-card border border-border bg-surface p-6',
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold">
          {m.home_github_title()}
        </span>
        <Link href={site.github} variant="subtle" className="font-mono text-xs">
          @{handle}
        </Link>
      </div>
      {data ? (
        <Calendar contributions={data} />
      ) : (
        <Text tone="muted" size="sm">
          {m.home_github_unavailable()}
        </Text>
      )}
    </figure>
  )
}
