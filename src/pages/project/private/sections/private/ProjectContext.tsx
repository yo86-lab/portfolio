import { Text } from '#/components/ui/Text'
import type { Message } from '#/utils/fields'

export function ProjectContext({ paragraphs }: { paragraphs: Message[] }) {
  return (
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
  )
}
