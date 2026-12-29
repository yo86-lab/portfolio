import { Plus } from 'lucide-react'
import {
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
} from 'react-aria-components'

import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { faq } from '#/content/faq'
import { mcp } from '#/content/mcp'
import { m } from '#/paraglide/messages'

const mcpPath = new URL(mcp.endpoint).pathname

export function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className="flex flex-wrap items-start gap-x-20 gap-y-6 pb-16 sm:gap-y-10 sm:pb-28"
    >
      <div className="flex min-w-0 flex-[0_1_18.75rem] flex-col gap-3">
        <Heading.H2 id="faq-title" size="xl" className="leading-tight">
          {m.about_faq_title()}
        </Heading.H2>
        <Text tone="muted" className="text-[15px]">
          {m.about_faq_intro()}{' '}
          <code className="font-mono text-sm text-foreground">{mcpPath}</code>.
        </Text>
      </div>
      <DisclosureGroup
        defaultExpandedKeys={[faq[0].id]}
        className="flex min-w-0 flex-[1_1_37.5rem] flex-col border-t border-border"
      >
        {faq.map(({ id, question, answer }) => (
          <Disclosure key={id} id={id} className="group border-b border-border">
            <Heading.H3 size="sm">
              <Button
                slot="trigger"
                variant="ghost"
                className="h-auto min-h-16 w-full justify-between gap-6 border-0 px-0 py-4 text-left text-lg font-medium whitespace-normal data-hovered:bg-transparent data-hovered:text-accent data-pressed:bg-transparent"
              >
                {question()}
                <Plus
                  aria-hidden
                  className="size-5 flex-none text-muted-foreground transition-transform group-data-expanded:rotate-45 motion-reduce:transition-none"
                />
              </Button>
            </Heading.H3>
            <DisclosurePanel>
              <Text
                tone="muted"
                className="pr-12 pb-6 leading-relaxed whitespace-pre-line"
              >
                {answer()}
              </Text>
            </DisclosurePanel>
          </Disclosure>
        ))}
      </DisclosureGroup>
    </section>
  )
}
