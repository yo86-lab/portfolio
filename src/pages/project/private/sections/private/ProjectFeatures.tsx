import {
  Calendar,
  ChartColumn,
  Clock,
  Filter,
  Layers,
  List,
  Mail,
  Monitor,
  Radio,
  Sheet,
  Smartphone,
  Trophy,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { SectionHeading } from '#/pages/project/private/sections/private/SectionHeading'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import type { Project } from '#/content/projects'
import { m } from '#/paraglide/messages'

const icons: Record<Project['features'][number]['icon'], LucideIcon> = {
  calendar: Calendar,
  chart: ChartColumn,
  clock: Clock,
  filter: Filter,
  layers: Layers,
  list: List,
  mail: Mail,
  monitor: Monitor,
  radio: Radio,
  sheet: Sheet,
  smartphone: Smartphone,
  trophy: Trophy,
  users: Users,
}

export function ProjectFeatures({
  features,
}: {
  features: Project['features']
}) {
  return (
    <>
      <SectionHeading id="features" title={m.project_page_features_title()} />
      <ul className="grid gap-6 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-8">
        {features.map((feature) => {
          const Icon = icons[feature.icon]

          return (
            <li
              key={feature.title()}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-1 border-t border-border pt-4.5 sm:flex sm:flex-col sm:gap-2.5 sm:pt-5"
            >
              <span
                aria-hidden
                className="row-span-2 inline-flex size-10 items-center justify-center rounded-control bg-accent/12 text-accent"
              >
                <Icon className="size-5" />
              </span>
              <Heading.H3 className="text-[17px] leading-snug font-semibold sm:text-[19px]">
                {feature.title()}
              </Heading.H3>
              <Text tone="muted" className="text-[15px]">
                {feature.description()}
              </Text>
            </li>
          )
        })}
      </ul>
    </>
  )
}
