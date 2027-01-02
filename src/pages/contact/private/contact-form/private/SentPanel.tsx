import { CircleCheck } from 'lucide-react'
import { useEffect, useRef } from 'react'

import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

export function SentPanel({ onSendAnother }: { onSendAnother: () => void }) {
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    titleRef.current?.focus()
  }, [])

  return (
    <div className="flex flex-col items-start gap-4 pb-2">
      <div className="flex items-center gap-3">
        <CircleCheck aria-hidden className="size-6 shrink-0 text-accent" />
        <Heading.H3
          ref={titleRef}
          tabIndex={-1}
          size="md"
          className="leading-snug outline-none"
        >
          {m.contact_success_title()}
        </Heading.H3>
      </div>
      <Text tone="muted" className="max-w-[48ch]">
        {m.contact_success_body()}
      </Text>
      <Button variant="secondary" onPress={onSendAnother} className="mt-2">
        {m.contact_success_again()}
      </Button>
    </div>
  )
}
