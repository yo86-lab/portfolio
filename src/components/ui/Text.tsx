import { Text as AriaText } from 'react-aria-components'
import type { TextProps as AriaTextProps } from 'react-aria-components'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const textStyles = tv({
  base: 'text-pretty',
  variants: {
    tone: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
    },
    size: {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    },
  },
  defaultVariants: {
    tone: 'default',
    size: 'md',
  },
})

export interface TextProps
  extends AriaTextProps, VariantProps<typeof textStyles> {}

export function Text({
  elementType = 'p',
  tone,
  size,
  className,
  ...props
}: TextProps) {
  return (
    <AriaText
      {...props}
      elementType={elementType}
      className={textStyles({ tone, size, className })}
    />
  )
}
