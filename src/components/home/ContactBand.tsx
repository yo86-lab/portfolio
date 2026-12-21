import { ArrowRight, Mail } from 'lucide-react'

import { SectionHeading } from '#/components/home/private/SectionHeading'
import { Button } from '#/components/ui/Button'
import { Text } from '#/components/ui/Text'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

export function ContactBand() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="scroll-mt-6 pb-20 sm:pb-28"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-card border border-border bg-surface p-6 sm:p-12">
        <div className="flex min-w-0 flex-[1_1_26rem] flex-col gap-2.5">
          <SectionHeading id="contact-title">
            {m.home_contact_title()}
          </SectionHeading>
          <Text tone="muted" size="lg">
            {m.home_contact_description()}
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button to="/contact" className="h-11 px-5">
            {m.home_hero_cta_contact()}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
          <Button
            href={`mailto:${site.email}`}
            variant="ghost"
            className="h-11 px-4 font-mono text-sm font-normal"
          >
            <Mail aria-hidden className="size-4 text-muted-foreground" />
            {site.email}
          </Button>
        </div>
      </div>
    </section>
  )
}
