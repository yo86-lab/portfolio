import type { ComponentProps } from 'react'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const containerStyles = tv({
  base: 'mx-auto w-full px-6 sm:px-8',
  variants: {
    size: {
      prose: 'max-w-prose',
      md: 'max-w-3xl',
      lg: 'max-w-6xl',
    },
  },
  defaultVariants: {
    size: 'lg',
  },
})

export interface ContainerProps
  extends ComponentProps<'div'>, VariantProps<typeof containerStyles> {}

export function Container({ size, className, ...props }: ContainerProps) {
  return <div {...props} className={containerStyles({ size, className })} />
}
