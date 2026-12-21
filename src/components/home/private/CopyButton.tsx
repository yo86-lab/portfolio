import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '#/components/ui/Button'
import { m } from '#/paraglide/messages'

const resetDelayMs = 2000

interface CopyButtonProps {
  text: string
}

export function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined

    const timeout = setTimeout(() => setCopied(false), resetDelayMs)
    return () => clearTimeout(timeout)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const Icon = copied ? Check : Copy

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onPress={() => void copy()}
        aria-label={
          copied ? m.home_mcp_copied_label() : m.home_mcp_copy_label()
        }
        className="h-9 gap-1.5 px-2.5 font-sans text-xs font-normal text-code-foreground data-hovered:bg-code-foreground/10 data-pressed:bg-code-foreground/15"
      >
        <Icon aria-hidden className="size-3.5" />
        {copied ? m.home_mcp_copied() : m.home_mcp_copy()}
      </Button>
      <span role="status" className="sr-only">
        {copied ? m.home_mcp_copied_label() : ''}
      </span>
    </>
  )
}
