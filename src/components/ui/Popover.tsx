import type { ReactNode } from 'react'
import {
  Dialog,
  Popover as AriaPopover,
  composeRenderProps,
} from 'react-aria-components'
import type { PopoverProps as AriaPopoverProps } from 'react-aria-components'

import { tv } from '#/utils/tv'

export { DialogTrigger as PopoverTrigger } from 'react-aria-components'

export const popoverStyles = tv({
  base: 'rounded-card border border-border bg-surface p-4 shadow-lg outline-none data-entering:animate-fade-in data-exiting:invisible motion-reduce:animate-none',
})

export interface PopoverProps extends Omit<AriaPopoverProps, 'children'> {
  'aria-label': string
  children: ReactNode
}

export function Popover({
  'aria-label': ariaLabel,
  children,
  className,
  offset = 8,
  ...props
}: PopoverProps) {
  return (
    <AriaPopover
      offset={offset}
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        popoverStyles({ className: resolvedClassName }),
      )}
    >
      <Dialog aria-label={ariaLabel} className="outline-none">
        {children}
      </Dialog>
    </AriaPopover>
  )
}
