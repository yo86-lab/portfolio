import { GraduationCap, Layers, ShieldCheck, Users } from 'lucide-react'

import { SectionHeading } from '#/components/home/private/SectionHeading'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

const principles = [
  {
    id: 'users',
    Icon: Users,
    title: m.home_approach_users_title,
    description: m.home_approach_users_description,
  },
  {
    id: 'overview',
    Icon: Layers,
    title: m.home_approach_overview_title,
    description: m.home_approach_overview_description,
  },
  {
    id: 'quality',
    Icon: ShieldCheck,
    title: m.home_approach_quality_title,
    description: m.home_approach_quality_description,
  },
  {
    id: 'learning',
    Icon: GraduationCap,
    title: m.home_approach_learning_title,
    description: m.home_approach_learning_description,
  },
]

export function Approach() {
  return (
    <section
      aria-labelledby="approach-title"
      className="flex flex-col gap-8 pb-20 sm:pb-28"
    >
      <SectionHeading id="approach-title">
        {m.home_approach_title()}
      </SectionHeading>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-x-10 gap-y-6">
        {principles.map(({ id, Icon, title, description }) => (
          <li
            key={id}
            className="flex flex-col gap-3 border-t border-border pt-5"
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
