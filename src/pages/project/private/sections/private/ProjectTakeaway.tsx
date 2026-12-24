import { SectionHeading } from '#/pages/project/private/sections/private/SectionHeading'
import { Card } from '#/components/ui/Card'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'
import type { Message } from '#/utils/fields'

interface ProjectTakeawayProps {
  takeaway: Message
  next?: Message[]
}

export function ProjectTakeaway({ takeaway, next }: ProjectTakeawayProps) {
  return (
    <>
      <SectionHeading
        id="takeaway"
        label={m.project_page_takeaway_label()}
        title={m.project_page_takeaway_title()}
      />
      <Text tone="muted" className="text-[17px] leading-relaxed">
        {takeaway()}
      </Text>
      {next && (
        <Card className="flex flex-col gap-2.5 p-5 sm:gap-3 sm:p-6">
          <span
            id="next-steps-title"
            className="inline-flex items-center gap-2 text-[13px] font-medium text-muted-foreground"
          >
            <span aria-hidden className="size-1.75 rounded-full bg-accent" />
            {m.project_page_next_steps()}
          </span>
          <ul
            aria-labelledby="next-steps-title"
            className="flex flex-col gap-2 text-[15px]"
          >
            {next.map((step) => (
              <li key={step()} className="flex gap-2.5">
                <span aria-hidden className="font-mono text-accent">
                  ›
                </span>
                {step()}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
