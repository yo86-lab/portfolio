import { X } from 'lucide-react'

import { CopyButton } from '#/components/shared/CopyButton'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'

interface ErrorDetailsProps {
  href: string
  eventId: string
  isRetrying: boolean
  className?: string
}

export function ErrorDetails({
  href,
  eventId,
  isRetrying,
  className,
}: ErrorDetailsProps) {
  return (
    <div
      className={cn(
        'max-w-120 min-w-0 flex-[1_1_380px] overflow-hidden rounded-xl border border-code-border bg-code font-mono text-code-foreground shadow-xl',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-code-border px-4.5 py-3.5">
        <span className="text-[0.8125rem] text-code-muted-foreground">
          {'// '}
          {m.error_details_title()}
        </span>
        <span className="text-xs text-code-prompt">
          {isRetrying
            ? m.error_details_retrying_tag()
            : m.error_details_failed_tag()}
        </span>
      </div>
      <div className="flex flex-col gap-2.5 p-4.5 text-sm">
        <p className="wrap-anywhere">
          <span aria-hidden className="text-code-prompt">
            ${' '}
          </span>
          GET {href}
        </p>
        <p className="flex items-center gap-2">
          <X aria-hidden className="size-3.5 shrink-0 text-code-prompt" />
          {isRetrying ? m.error_details_retrying() : m.error_details_failed()}
        </p>
      </div>
      <div className="flex items-center gap-3 border-t border-code-border py-3 pr-3 pl-4.5 text-[0.8125rem]">
        <span className="shrink-0 text-code-muted-foreground">
          {m.error_details_reference()}
        </span>
        <code className="min-w-0 truncate text-sm">{eventId}</code>
        <CopyButton
          text={eventId}
          labels={{
            copy: m.error_copy(),
            copied: m.error_copied(),
            copyLabel: m.error_copy_reference(),
            copiedLabel: m.error_reference_copied(),
          }}
          className="ml-auto shrink-0 border-code-border font-sans text-[0.8125rem] font-normal text-code-foreground outline-code-prompt data-hovered:bg-code-foreground/10 data-pressed:bg-code-foreground/15"
          iconClassName="size-3.5"
          copiedIconClassName="text-code-prompt"
        />
      </div>
    </div>
  )
}
