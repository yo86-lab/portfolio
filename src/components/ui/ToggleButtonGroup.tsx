import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  composeRenderProps,
} from 'react-aria-components'
import type {
  ToggleButtonGroupProps as AriaToggleButtonGroupProps,
  ToggleButtonProps as AriaToggleButtonProps,
} from 'react-aria-components'

import { tv } from '#/utils/tv'

export const toggleButtonGroupStyles = tv({
  base: 'inline-flex gap-0.5 rounded-control border border-border bg-surface p-0.5 data-disabled:opacity-50 data-[orientation=vertical]:flex-col',
})

export const toggleButtonStyles = tv({
  base: 'inline-flex h-7 min-w-8 cursor-pointer items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-0.125rem)] px-1.5 text-sm font-medium text-muted-foreground outline-accent transition-colors data-disabled:cursor-not-allowed data-focus-visible:outline-2 data-focus-visible:outline-offset-2 not-data-selected:data-hovered:bg-foreground/5 not-data-selected:data-hovered:text-foreground not-data-selected:data-pressed:bg-foreground/10 data-selected:bg-accent data-selected:text-accent-foreground',
})

function ToggleButtonGroupRoot({
  className,
  ...props
}: AriaToggleButtonGroupProps) {
  return (
    <AriaToggleButtonGroup
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        toggleButtonGroupStyles({ className: resolvedClassName }),
      )}
    />
  )
}

function ToggleButtonGroupItem({ className, ...props }: AriaToggleButtonProps) {
  return (
    <AriaToggleButton
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        toggleButtonStyles({ className: resolvedClassName }),
      )}
    />
  )
}

export const ToggleButtonGroup = Object.assign(ToggleButtonGroupRoot, {
  Item: ToggleButtonGroupItem,
})
