import { Check, Copy, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '#/components/ui/Button'
import { m } from '#/paraglide/messages'
import { cn } from '#/utils/cn'

type CopyStatus = 'idle' | 'copied' | 'failed'

const resetDelayMs = { copied: 2000, failed: 4000 }

const icons = { idle: Copy, copied: Check, failed: X }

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
  copiedIconClassName?: string
}

export function CopyButton({
  text,
  labels,
  className,
  iconClassName,
  copiedIconClassName,
}: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle')

  useEffect(() => {
    if (status === 'idle') return undefined

    const timeout = setTimeout(() => setStatus('idle'), resetDelayMs[status])
    return () => clearTimeout(timeout)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const Icon = icons[status]
  const { visible, label } = {
    idle: { visible: labels.copy, label: labels.copyLabel },
    copied: { visible: labels.copied, label: labels.copiedLabel },
    failed: {
      visible: m.common_copy_failed(),
      label: m.common_copy_failed_label(),
    },
  }[status]

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onPress={() => void copy()}
        aria-label={label}
        className={className}
      >
        <Icon
          aria-hidden
          className={cn(
            iconClassName,
            status === 'copied' && copiedIconClassName,
          )}
        />
        {visible}
      </Button>
      <span role="status" className="sr-only">
        {status === 'idle' ? '' : label}
      </span>
    </>
  )
}
