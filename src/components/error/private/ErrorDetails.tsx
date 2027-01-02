import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '#/components/ui/Button'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'

const copiedDuration = 2000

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
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), copiedDuration)
    return () => clearTimeout(timeout)
  }, [copied])

  const copy = () => {
    navigator.clipboard.writeText(eventId).then(
      () => setCopied(true),
      () => setCopied(false),
    )
  }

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
        <Button
          variant="ghost"
          size="sm"
          onPress={copy}
          aria-label={m.error_copy_reference()}
          className="ml-auto shrink-0 border-code-border font-sans text-[0.8125rem] font-normal text-code-foreground outline-code-prompt data-hovered:bg-code-foreground/10 data-pressed:bg-code-foreground/15"
        >
          {copied ? (
            <>
              <Check aria-hidden className="size-3.5 text-code-prompt" />
              {m.error_copied()}
            </>
          ) : (
            <>
              <Copy aria-hidden className="size-3.5" />
              {m.error_copy()}
            </>
          )}
        </Button>
        <span aria-live="polite" className="sr-only">
          {copied ? m.error_reference_copied() : ''}
        </span>
      </div>
    </div>
  )
}
