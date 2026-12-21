import { SectionHeading } from '#/components/home/private/SectionHeading'
import { Badge } from '#/components/ui/Badge'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { method } from '#/content/method'
import { m } from '#/paraglide/messages'

export function Method() {
  return (
    <section
      aria-labelledby="method-title"
      className="flex flex-col gap-10 pb-20 sm:pb-28"
    >
      <div className="flex flex-col gap-3">
        <SectionHeading id="method-title">
          {m.home_method_title()}
        </SectionHeading>
        <Text tone="muted" size="lg" className="max-w-[62ch]">
          {m.home_method_intro()}
        </Text>
      </div>
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-5">
        {method.map((step, index) => (
          <li
            key={index}
            className="flex flex-col gap-2.5 rounded-card border border-border bg-surface p-5"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm text-accent">
                {String(index + 1).padStart(2, '0')}
              </span>
              <Badge
                value={step.actor()}
                tone={
                  step.actor === m.home_method_actor_me ? 'accent' : 'neutral'
                }
              />
            </div>
            <Heading.H3 size="md" className="leading-snug tracking-[-0.01em]">
              {step.title()}
            </Heading.H3>
            <Text tone="muted" className="text-[15px]">
              {step.description()}
            </Text>
            <span className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
              {step.tools
                .map((tool) => (typeof tool === 'string' ? tool : tool()))
                .join(' · ')}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
