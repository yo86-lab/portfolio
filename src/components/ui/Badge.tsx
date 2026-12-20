import type { ComponentProps } from 'react'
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
  extends ComponentProps<'span'>, VariantProps<typeof badgeStyles> {}

export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span {...props} className={badgeStyles({ tone, className })} />
}
