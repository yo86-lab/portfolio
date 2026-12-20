import type { ReactNode } from 'react'
import {
  Tooltip as AriaTooltip,
  TooltipTrigger,
  composeRenderProps,
} from 'react-aria-components'
import type {
  TooltipProps as AriaTooltipProps,
  TooltipTriggerComponentProps,
} from 'react-aria-components'

import { tv } from '#/utils/tv'

export const tooltipStyles = tv({
  base: 'pointer-events-none rounded-control bg-foreground px-2 py-1 text-xs font-medium text-background shadow-sm data-entering:animate-fade-in data-exiting:invisible motion-reduce:animate-none',
})

export interface TooltipProps
  extends
    Omit<TooltipTriggerComponentProps, 'children'>,
    Pick<AriaTooltipProps, 'placement' | 'offset' | 'className'> {
  content: string
  children: ReactNode
}

export function Tooltip({
  content,
  children,
  placement,
  offset = 6,
  className,
  delay = 500,
  ...triggerProps
}: TooltipProps) {
  return (
    <TooltipTrigger delay={delay} {...triggerProps}>
      {children}
      <AriaTooltip
        placement={placement}
        offset={offset}
        className={composeRenderProps(className, (resolvedClassName) =>
          tooltipStyles({ className: resolvedClassName }),
        )}
      >
        {content}
      </AriaTooltip>
    </TooltipTrigger>
  )
}
