import { ArrowRight, ArrowUpRight, Mail } from 'lucide-react'
import { useId } from 'react'

import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

export interface ContactBandProps {
  title: string
  description: string
  secondary: 'email' | 'linkedin'
}

function SecondaryLink({ secondary }: Pick<ContactBandProps, 'secondary'>) {
  if (secondary === 'linkedin') {
    return (
      <Button href={site.linkedin} variant="ghost" className="h-11 px-4">
        {m.layout_footer_linkedin()}
        <ArrowUpRight aria-hidden className="size-4 text-muted-foreground" />
      </Button>
    )
  }

  return (
    <Button
      href={`mailto:${site.email}`}
      variant="ghost"
      className="h-11 px-4 font-mono text-sm font-normal"
    >
      <Mail aria-hidden className="size-4 text-muted-foreground" />
      {site.email}
    </Button>
  )
}

export function ContactBand({
  title,
  description,
  secondary,
}: ContactBandProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="pb-20 sm:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-card border border-border bg-surface p-6 sm:p-12">
        <div className="flex min-w-0 flex-[1_1_26rem] flex-col gap-2.5">
          <Heading.H2 id={titleId} size="xl" className="leading-tight">
            {title}
          </Heading.H2>
          <Text tone="muted" size="lg">
            {description}
          </Text>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button to="/contact" className="h-11 px-5">
            {m.home_hero_cta_contact()}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
          <SecondaryLink secondary={secondary} />
        </div>
      </div>
    </section>
  )
}
