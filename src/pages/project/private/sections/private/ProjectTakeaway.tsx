import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'
import type { Message } from '#/utils/fields'

interface ProjectTakeawayProps {
  takeaway: Message
  next?: Message[]
}

function NextSteps({ next }: { next: Message[] }) {
  return (
    <div className="flex flex-col gap-2.5 border-y border-border py-4 sm:grid sm:grid-cols-[12.5rem_minmax(0,1fr)] sm:gap-6 sm:py-5">
      <span
        id="next-steps-title"
        className="font-mono text-sm font-medium text-accent"
      >
        {m.project_page_next_steps()}
      </span>
      <ul
        aria-labelledby="next-steps-title"
        className="flex flex-col gap-2 text-[15px] sm:gap-2.5 sm:text-base"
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
    </div>
  )
}

export function ProjectTakeaway({ takeaway, next }: ProjectTakeawayProps) {
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <Text className="text-lg leading-[1.55] tracking-[-0.005em] sm:text-xl">
        {takeaway()}
      </Text>
      {next && <NextSteps next={next} />}
    </div>
  )
}
