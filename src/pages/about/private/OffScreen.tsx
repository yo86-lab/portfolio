import { Bike, BookOpen, Rocket } from 'lucide-react'

import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

const interests = [
  {
    icon: BookOpen,
    title: m.about_offscreen_reading_title,
    description: m.about_offscreen_reading_description,
  },
  {
    icon: Bike,
    title: m.about_offscreen_sport_title,
    description: m.about_offscreen_sport_description,
  },
  {
    icon: Rocket,
    title: m.about_offscreen_side_project_title,
    description: m.about_offscreen_side_project_description,
  },
]

export function OffScreen() {
  return (
    <section
      aria-labelledby="offscreen-title"
      className="flex flex-col gap-5 pb-16 sm:gap-8 sm:pb-28"
    >
      <Heading.H2 id="offscreen-title" size="xl" className="leading-tight">
        {m.about_offscreen_title()}
      </Heading.H2>
      <ul className="grid gap-x-10 gap-y-8 md:grid-cols-3">
        {interests.map(({ icon: Icon, title, description }) => (
          <li
            key={title()}
            className="flex flex-col gap-2.5 border-t border-border pt-5"
          >
            <span
              aria-hidden
              className="inline-flex size-10 items-center justify-center rounded-control bg-accent/12 text-accent"
            >
              <Icon className="size-5" />
            </span>
            <Heading.H3 size="md" className="leading-snug tracking-[-0.01em]">
              {title()}
            </Heading.H3>
            <Text tone="muted" className="text-[15px]">
              {description()}
            </Text>
          </li>
        ))}
      </ul>
    </section>
  )
}
