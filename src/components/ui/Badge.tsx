import type { ComponentProps, ReactNode } from 'react'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const badgeStyles = tv({
  base: 'inline-flex items-center rounded-control border px-2 py-0.5 font-mono text-xs',
  variants: {
    tone: {
      neutral: 'border-border text-muted-foreground',
      accent: 'border-accent/30 bg-accent/10 text-accent',
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
})

export interface BadgeProps
  extends
    Omit<ComponentProps<'span'>, 'children'>,
    VariantProps<typeof badgeStyles> {
  value: string
  icon?: ReactNode
}

export function Badge({ value, icon, tone, className, ...props }: BadgeProps) {
  return (
    <span {...props} className={badgeStyles({ tone, className })}>
      {icon}
      {value}
    </span>
  )
}
