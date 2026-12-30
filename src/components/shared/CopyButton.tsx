import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '#/components/ui/Button'

const resetDelayMs = 2000

export interface CopyButtonLabels {
  copy: string
  copied: string
  copyLabel: string
  copiedLabel: string
}

export interface CopyButtonProps {
  text: string
  labels: CopyButtonLabels
  className?: string
  iconClassName?: string
}

export function CopyButton({
  text,
  labels,
  className,
  iconClassName,
}: CopyButtonProps) {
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
        aria-label={copied ? labels.copiedLabel : labels.copyLabel}
        className={className}
      >
        <Icon aria-hidden className={iconClassName} />
        {copied ? labels.copied : labels.copy}
      </Button>
      <span role="status" className="sr-only">
        {copied ? labels.copiedLabel : ''}
      </span>
    </>
  )
}
