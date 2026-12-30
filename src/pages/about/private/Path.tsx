import { ArrowRight, Check } from 'lucide-react'

import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { path } from '#/content/path'
import { m } from '#/paraglide/messages'

export function Path() {
  return (
    <section
      aria-labelledby="path-title"
      className="flex flex-col gap-5 pb-16 sm:gap-8 sm:pb-28"
    >
      <Heading.H2 id="path-title" size="xl" className="leading-tight">
        {m.about_path_title()}
      </Heading.H2>
      <div className="flex flex-col items-stretch gap-4 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-6 rounded-card border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-muted-foreground">
              {m.about_path_today_label()}
            </span>
            <Heading.H3 size="lg" className="leading-snug tracking-[-0.01em]">
              {m.about_path_today_title()}
            </Heading.H3>
          </div>
          <ul className="flex flex-col gap-4.5">
            {path.assets.map(({ id, title, description }) => (
              <li key={id} className="flex gap-3.5">
                <Check
                  aria-hidden
                  className="mt-0.75 size-4.5 flex-none text-accent"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="font-semibold">{title()}</span>
                  <span className="text-[15px] text-muted-foreground">
                    {description()}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div
          aria-hidden
          className="flex flex-none items-center justify-center text-accent lg:w-10"
        >
          <ArrowRight className="size-6 rotate-90 lg:rotate-0" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6 rounded-card border-[1.5px] border-accent bg-accent/5 p-6 sm:p-8">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-accent">
              {m.about_path_horizon({ years: path.goal.horizonYears })}
            </span>
            <Heading.H3 size="lg" className="leading-snug tracking-[-0.01em]">
              {m.about_path_goal_heading()}
            </Heading.H3>
          </div>
          <Text className="text-xl/snug font-medium tracking-[-0.015em] sm:text-2xl">
            {path.goal.title()}
          </Text>
          <Text tone="muted" className="text-[15px]">
            {path.goal.reason()}
          </Text>
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <span className="text-[13px] font-medium text-muted-foreground">
              {m.about_path_next_steps()}
            </span>
            <ol className="flex flex-col gap-3 text-[15px]">
              {path.nextSteps.map((step, index) => (
                <li key={step()} className="flex gap-3">
                  <span
                    aria-hidden
                    className="flex-none pt-0.5 font-mono text-[13px] text-accent"
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {step()}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
