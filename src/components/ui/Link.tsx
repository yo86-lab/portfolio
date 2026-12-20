import { createLink } from '@tanstack/react-router'
import { Link as AriaLink, composeRenderProps } from 'react-aria-components'
import type { LinkProps as AriaLinkProps } from 'react-aria-components'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

import { buttonStyles } from './Button'
import type { ButtonStyleProps } from './Button'

export const linkStyles = tv({
  base: 'cursor-pointer rounded-sm outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:outline-offset-2',
  variants: {
    variant: {
      inline:
        'text-accent underline decoration-accent/40 underline-offset-4 data-hovered:decoration-accent',
      subtle:
        'text-muted-foreground data-current:text-foreground data-hovered:text-foreground',
    },
  },
  defaultVariants: {
    variant: 'inline',
  },
})

export interface ExternalLinkProps
  extends AriaLinkProps, VariantProps<typeof linkStyles> {}

export function ExternalLink({
  variant,
  className,
  ...props
}: ExternalLinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        linkStyles({ variant, className: resolvedClassName }),
      )}
    />
  )
}

export const Link = createLink(ExternalLink)

interface ButtonStyledLinkProps extends AriaLinkProps, ButtonStyleProps {}

function ButtonStyledLink({
  variant,
  size,
  className,
  ...props
}: ButtonStyledLinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        buttonStyles({ variant, size, className: resolvedClassName }),
      )}
    />
  )
}

export const ButtonLink = createLink(ButtonStyledLink)
