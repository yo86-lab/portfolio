import { Button as AriaButton, composeRenderProps } from 'react-aria-components'
import type { ButtonProps as AriaButtonProps } from 'react-aria-components'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const buttonStyles = tv({
  base: 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border font-medium whitespace-nowrap outline-accent transition-colors data-disabled:cursor-not-allowed data-disabled:opacity-50 data-focus-visible:outline-2 data-focus-visible:outline-offset-2',
  variants: {
    variant: {
      primary:
        'border-accent bg-accent text-accent-foreground data-hovered:bg-accent/90 data-pressed:bg-accent/80',
      secondary:
        'border-border bg-surface text-foreground data-hovered:border-foreground/30 data-pressed:bg-foreground/5',
      ghost:
        'border-transparent text-foreground data-hovered:bg-foreground/5 data-pressed:bg-foreground/10',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-base',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
})

export type ButtonStyleProps = VariantProps<typeof buttonStyles>

export interface ButtonProps extends AriaButtonProps, ButtonStyleProps {}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        buttonStyles({ variant, size, className: resolvedClassName }),
      )}
    />
  )
}
