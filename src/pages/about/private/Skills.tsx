import { useId } from 'react'

import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { skills, skillsAt } from '#/content/skills'
import type { Skill, SkillLevel } from '#/content/skills'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'
import { tv } from '#/utils/tv'

interface Level {
  level: SkillLevel
  title: () => string
  description: () => string
  bars: number
}

const levels: readonly Level[] = [
  {
    level: 'daily',
    title: m.about_skills_level_daily_title,
    description: m.about_skills_level_daily_description,
    bars: 3,
  },
  {
    level: 'comfortable',
    title: m.about_skills_level_comfortable_title,
    description: m.about_skills_level_comfortable_description,
    bars: 2,
  },
  {
    level: 'learning',
    title: m.about_skills_level_learning_title,
    description: m.about_skills_level_learning_description,
    bars: 1,
  },
]

const cardStyles = tv({
  base: 'flex flex-col gap-4 rounded-card p-5 sm:p-6',
  variants: {
    level: {
      daily: 'border border-border bg-surface',
      comfortable: 'border border-border bg-surface',
      learning: 'border-[1.5px] border-dashed border-border',
    },
  },
})

const chipStyles = tv({
  base: 'rounded-control font-mono text-[13px]',
  variants: {
    level: {
      daily: 'bg-accent/12 px-2.5 py-1',
      comfortable: 'border border-border px-2.25 py-0.75',
      learning:
        'border border-dashed border-muted-foreground px-2.25 py-0.75 text-muted-foreground',
    },
  },
})

const barHeights = ['h-1.5', 'h-2.75', 'h-4']

function LevelBars({ filled }: { filled: number }) {
  return (
    <span aria-hidden className="inline-flex h-4 items-end gap-0.75">
      {barHeights.map((height, index) => (
        <span
          key={height}
          className={cn(
            'w-1 rounded-[1px]',
            height,
            index < filled ? 'bg-accent' : 'bg-border',
          )}
        />
      ))}
    </span>
  )
}

function skillName({ name }: Skill) {
  return typeof name === 'string' ? name : name()
}

function LevelCard({ level, title, description, bars }: Level) {
  const titleId = useId()

  return (
    <div className={cardStyles({ level })}>
      <div className="flex items-center justify-between gap-3">
        <Heading.H3 id={titleId} size="sm" className="font-semibold">
          {title()}
        </Heading.H3>
        <LevelBars filled={bars} />
      </div>
      <ul aria-labelledby={titleId} className="flex flex-wrap gap-2">
        {skillsAt(skills, level).map((skill) => (
          <li key={skillName(skill)} className={chipStyles({ level })}>
            {skillName(skill)}
          </li>
        ))}
      </ul>
      <Text
        tone="muted"
        size="sm"
        className="mt-auto border-t border-border pt-3"
      >
        {description()}
      </Text>
    </div>
  )
}

export function Skills() {
  return (
    <section
      aria-labelledby="skills-title"
      className="flex flex-col gap-5 pb-16 sm:gap-8 sm:pb-28"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <Heading.H2 id="skills-title" size="xl" className="leading-tight">
          {m.about_skills_title()}
        </Heading.H2>
        <Text tone="muted" className="max-w-[44ch] text-[15px]">
          {m.about_skills_intro()}
        </Text>
      </div>
      <div className="grid gap-3 sm:gap-5 md:grid-cols-3">
        {levels.map((level) => (
          <LevelCard key={level.level} {...level} />
        ))}
      </div>
    </section>
  )
}
