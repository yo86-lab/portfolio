import { SectionHeading } from '#/pages/project/private/sections/private/SectionHeading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'
import type { Message } from '#/utils/fields'

export function ProjectContext({ paragraphs }: { paragraphs: Message[] }) {
  return (
    <>
      <SectionHeading
        id="context"
        label={m.project_page_context_label()}
        title={m.project_page_context_title()}
      />
      <div className="flex flex-col gap-4">
        {paragraphs.map((paragraph) => (
          <Text
            key={paragraph()}
            tone="muted"
            className="text-[17px] leading-relaxed"
          >
            {paragraph()}
          </Text>
        ))}
      </div>
    </>
  )
}
