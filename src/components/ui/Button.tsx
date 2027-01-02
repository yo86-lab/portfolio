import { createLink } from '@tanstack/react-router'
import type {
  AnyRouter,
  LinkComponentProps,
  RegisteredRouter,
} from '@tanstack/react-router'
import type { ComponentProps, ReactElement } from 'react'
import {
  Button as AriaButton,
  Link as AriaLink,
  composeRenderProps,
} from 'react-aria-components'
import type {
  ButtonProps as AriaButtonProps,
  LinkProps as AriaLinkProps,
} from 'react-aria-components'
import type { VariantProps } from 'tailwind-variants'

import { preventNativeLinkActivation } from '#/utils/client-navigation'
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
      'icon-md': 'size-8 [&_svg]:size-4',
      'icon-lg': 'size-11 [&_svg]:size-5',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
})

export type ButtonStyleProps = VariantProps<typeof buttonStyles>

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

function ClientButtonStyledLink({
  onKeyDown,
  ...props
}: ButtonStyledLinkProps) {
  return (
    <ButtonStyledLink
      {...props}
      onKeyDown={(event) => {
        preventNativeLinkActivation(event)
        onKeyDown?.(event)
      }}
    />
  )
}

const ButtonRouterLink = createLink(ClientButtonStyledLink)

export interface ActionButtonProps extends AriaButtonProps, ButtonStyleProps {
  to?: never
  href?: never
}

export interface ExternalButtonProps extends ButtonStyledLinkProps {
  href: string
  to?: never
}

type InternalButtonProps = ComponentProps<typeof ButtonRouterLink>

type AnyButtonProps =
  ActionButtonProps | ExternalButtonProps | InternalButtonProps

const isInternalButton = (
  props: AnyButtonProps,
): props is InternalButtonProps => props.to !== undefined

const isExternalButton = (
  props: AnyButtonProps,
): props is ExternalButtonProps => 'href' in props && props.href !== undefined

export function Button(props: ActionButtonProps): ReactElement
export function Button(props: ExternalButtonProps): ReactElement
export function Button<
  TRouter extends AnyRouter = RegisteredRouter,
  const TFrom extends string = string,
  const TTo extends string | undefined = undefined,
  const TMaskFrom extends string = TFrom,
  const TMaskTo extends string = '',
>(
  props: LinkComponentProps<
    typeof ButtonStyledLink,
    TRouter,
    TFrom,
    TTo,
    TMaskFrom,
    TMaskTo
  > & { href?: never },
): ReactElement
export function Button(props: AnyButtonProps) {
  if (isInternalButton(props)) {
    return <ButtonRouterLink {...props} />
  }

  if (isExternalButton(props)) {
    return <ButtonStyledLink {...props} />
  }

  const { variant, size, className, ...buttonProps } = props

  return (
    <AriaButton
      {...buttonProps}
      className={composeRenderProps(className, (resolvedClassName) =>
        buttonStyles({ variant, size, className: resolvedClassName }),
      )}
    />
  )
}
