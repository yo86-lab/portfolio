import { createLink } from '@tanstack/react-router'
import { Link as AriaLink, composeRenderProps } from 'react-aria-components'
import type { LinkProps as AriaLinkProps } from 'react-aria-components'

import { tv } from '#/utils/tv'

import { buttonStyles } from './Button'
import type { ButtonStyleProps } from './Button'

const textLinkStyles = tv({
  base: 'cursor-pointer rounded-sm outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:outline-offset-2',
  variants: {
    variant: {
      inline:
        'text-accent underline decoration-accent/40 underline-offset-4 data-hovered:decoration-accent',
      subtle:
        'text-muted-foreground data-current:text-foreground data-hovered:text-foreground',
    },
  },
})

type TextLinkVariant = 'inline' | 'subtle'

type ButtonVariant = NonNullable<ButtonStyleProps['variant']>

export interface LinkStyleProps {
  variant?: TextLinkVariant | ButtonVariant
  size?: ButtonStyleProps['size']
  className?: string
}

const isTextLinkVariant = (
  variant: TextLinkVariant | ButtonVariant,
): variant is TextLinkVariant => variant === 'inline' || variant === 'subtle'

export function linkStyles({
  variant = 'inline',
  size,
  className,
}: LinkStyleProps) {
  return isTextLinkVariant(variant)
    ? textLinkStyles({ variant, className })
    : buttonStyles({ variant, size, className })
}

export interface ExternalLinkProps
  extends AriaLinkProps, Omit<LinkStyleProps, 'className'> {}

export function ExternalLink({
  variant,
  size,
  className,
  ...props
}: ExternalLinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        linkStyles({ variant, size, className: resolvedClassName }),
      )}
    />
  )
}

export const Link = createLink(ExternalLink)
