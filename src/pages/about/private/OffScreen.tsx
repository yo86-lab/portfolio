import { Bike, Gamepad2, Spade } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { interests } from '#/content/interests'
import type { InterestId } from '#/content/interests'
import { m } from '#/paraglide/messages'

const icons: Record<InterestId, LucideIcon> = {
  game: Gamepad2,
  sport: Bike,
  poker: Spade,
}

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
        {interests.map(({ id, title, description }) => {
          const Icon = icons[id]

          return (
            <li
              key={id}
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
          )
        })}
      </ul>
    </section>
  )
}
