import type { ComponentProps } from 'react'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const sectionStyles = tv({
  variants: {
    spacing: {
      md: 'py-12 sm:py-16',
      lg: 'py-16 sm:py-24',
    },
  },
  defaultVariants: {
    spacing: 'lg',
  },
})

export interface SectionProps
  extends ComponentProps<'section'>, VariantProps<typeof sectionStyles> {}

export function Section({ spacing, className, ...props }: SectionProps) {
  return (
    <section {...props} className={sectionStyles({ spacing, className })} />
  )
}
