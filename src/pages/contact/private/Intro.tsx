import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

export function Intro() {
  return (
    <section
      aria-labelledby="contact-title"
      className="flex flex-col items-start gap-4 pt-6 pb-8 sm:gap-5 sm:pt-14 sm:pb-12"
    >
      <Heading.H1
        id="contact-title"
        size="display"
        className="leading-[1.05] tracking-[-0.035em] lg:text-[56px]"
      >
        {m.contact_title()}
      </Heading.H1>
      <Text tone="muted" className="max-w-[52ch] text-[17px] sm:text-[19px]">
        {m.contact_intro()}
      </Text>
    </section>
  )
}
