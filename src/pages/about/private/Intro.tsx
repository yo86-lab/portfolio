import { Download } from 'lucide-react'

import portrait from '#/assets/portrait/portrait.webp'
import { CoverImage } from '#/components/shared/CoverImage'
import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

const portraitSlots = [
  { minWidth: '64rem', width: '22.5rem', ratio: 4 / 5 },
  { minWidth: '40rem', width: 'calc(100vw - 4rem)', ratio: 4 / 5 },
  { width: 'calc(100vw - 3rem)', ratio: 4 / 5 },
]

export function Intro() {
  return (
    <section
      aria-labelledby="about-title"
      className="grid items-center gap-x-18 gap-y-6 pt-6 pb-8 sm:pt-14 sm:pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)]"
    >
      <div className="flex flex-col gap-5 lg:self-end">
        <Heading.H1
          id="about-title"
          size="display"
          className="leading-[1.05] tracking-[-0.035em] lg:text-[56px]"
        >
          {m.about_intro_title()}
        </Heading.H1>
        <Text tone="muted" className="max-w-[56ch] text-[17px] sm:text-[19px]">
          {m.about_intro_career()}
        </Text>
        <Text tone="muted" className="max-w-[56ch] text-[17px] sm:text-[19px]">
          {m.about_intro_reflex()}
        </Text>
        <Text tone="muted" className="max-w-[56ch] text-[17px] sm:text-[19px]">
          {m.about_intro_overview()}
        </Text>
      </div>
      <figure className="m-0 lg:row-span-2">
        <CoverImage
          src={portrait}
          alt={m.about_portrait_alt()}
          slots={portraitSlots}
          width={960}
          height={1200}
          className="aspect-4/5 w-full rounded-card border border-border object-cover shadow-[0_24px_48px_-24px_--alpha(var(--color-foreground)/22%)]"
        />
      </figure>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3 lg:self-start lg:pt-2">
        {site.resume && (
          <Button
            href={site.resume}
            download={site.resumeFileName}
            className="h-11 px-5"
          >
            <Download aria-hidden className="size-4" />
            {m.home_path_cv()}
          </Button>
        )}
        <Button to="/contact" variant="secondary" className="h-11 px-5">
          {m.home_hero_cta_contact()}
        </Button>
      </div>
    </section>
  )
}
