import { cloneElement, useRef } from 'react'
import type { ReactElement, Ref } from 'react'
import {
  Tooltip as AriaTooltip,
  TooltipContext,
  TooltipTriggerStateContext,
  composeRenderProps,
} from 'react-aria-components'
import type { TooltipProps as AriaTooltipProps } from 'react-aria-components'
import { mergeProps } from 'react-aria/mergeProps'
import { useTooltipTrigger } from 'react-aria/useTooltipTrigger'
import type { TooltipTriggerProps } from 'react-aria/useTooltipTrigger'
import { useTooltipTriggerState } from 'react-stately/useTooltipTriggerState'

import { tv } from '#/utils/tv'

export const tooltipStyles = tv({
  base: 'pointer-events-none rounded-control bg-foreground px-2 py-1 text-xs font-medium text-background shadow-sm data-entering:animate-fade-in data-exiting:invisible motion-reduce:animate-none',
})

export interface TooltipProps
  extends
    TooltipTriggerProps,
    Pick<AriaTooltipProps, 'placement' | 'offset' | 'className'> {
  content: string
  children: ReactElement<{ ref?: Ref<HTMLElement> }>
}

export function Tooltip({
  content,
  children,
  placement,
  offset = 6,
  className,
  delay = 500,
  ...triggerOptions
}: TooltipProps) {
  const options = { delay, ...triggerOptions }
  const state = useTooltipTriggerState(options)
  const triggerRef = useRef<HTMLElement>(null)
  const { triggerProps, tooltipProps } = useTooltipTrigger(
    options,
    state,
    triggerRef,
  )
  const { 'aria-describedby': describedBy, ...visualTriggerProps } =
    triggerProps

  return (
    <TooltipTriggerStateContext value={state}>
      <TooltipContext value={{ ...tooltipProps, triggerRef }}>
        {cloneElement(children, {
          ...mergeProps(children.props, visualTriggerProps),
          ref: triggerRef,
        })}
        <AriaTooltip
          aria-hidden
          placement={placement}
          offset={offset}
          className={composeRenderProps(className, (resolvedClassName) =>
            tooltipStyles({ className: resolvedClassName }),
          )}
        >
          {content}
        </AriaTooltip>
      </TooltipContext>
    </TooltipTriggerStateContext>
  )
}
