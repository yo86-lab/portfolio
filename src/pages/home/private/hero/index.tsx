import { ArrowRight } from 'lucide-react'

import { McpCard } from '#/pages/home/private/hero/private/McpCard'
import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

export function HomeHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex flex-wrap items-start gap-x-16 gap-y-14 pt-10 pb-20 sm:pt-18 sm:pb-28"
    >
      <div className="flex min-w-0 flex-[1_1_32rem] flex-col items-start gap-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-sm text-muted-foreground">
          <span aria-hidden className="size-1.75 rounded-full bg-accent" />
          {m.home_hero_status()}
        </span>
        <Heading.H1
          id="hero-title"
          size="display"
          className="leading-[1.08] tracking-[-0.03em]"
        >
          {m.home_hero_headline()}
        </Heading.H1>
        <Text tone="muted" className="max-w-[54ch] text-lg sm:text-[19px]">
          {m.home_hero_intro()}
        </Text>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button to="/projects" className="h-11 px-5">
            {m.home_hero_cta_projects()}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
          <Button to="/contact" variant="secondary" className="h-11 px-5">
            {m.home_hero_cta_contact()}
          </Button>
        </div>
      </div>
      <McpCard />
    </section>
  )
}
