import { CircleAlert } from 'lucide-react'

import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'

export type SendErrorReason = 'failed' | 'rate_limited'

const reasonMessages: Record<SendErrorReason, () => string> = {
  failed: m.contact_error_failed,
  rate_limited: m.contact_error_rate_limited,
}

export function SendError({ reason }: { reason: SendErrorReason }) {
  return (
    <div
      role="alert"
      className="flex gap-3 rounded-control border border-danger/40 bg-danger/8 p-4"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
      <div className="flex flex-col gap-1">
        <Text elementType="strong" size="sm" className="font-semibold">
          {m.contact_error_title()}
        </Text>
        <Text size="sm">{reasonMessages[reason]()}</Text>
      </div>
    </div>
  )
}
