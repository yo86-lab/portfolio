import { createLink } from '@tanstack/react-router'
import type {
  AnyRouter,
  LinkComponentProps,
  RegisteredRouter,
} from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import type { ComponentProps, ReactElement } from 'react'
import { Link as AriaLink, composeRenderProps } from 'react-aria-components'
import type { LinkProps as AriaLinkProps } from 'react-aria-components'
import type { VariantProps } from 'tailwind-variants'

import { m } from '#/paraglide/messages'
import { preventNativeLinkActivation } from '#/utils/client-navigation'
import { tv } from '#/utils/tv'

export const linkStyles = tv({
  base: 'cursor-pointer rounded-sm outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:outline-offset-2',
  variants: {
    variant: {
      inline:
        'text-accent underline decoration-accent/40 underline-offset-4 data-hovered:decoration-accent',
      subtle:
        'text-muted-foreground data-current:text-foreground data-hovered:text-foreground',
      plain: '',
    },
  },
  defaultVariants: {
    variant: 'inline',
  },
})

interface StyledLinkProps
  extends AriaLinkProps, VariantProps<typeof linkStyles> {}

function StyledLink({ variant, className, ...props }: StyledLinkProps) {
  return (
    <AriaLink
      {...props}
      className={composeRenderProps(className, (resolvedClassName) =>
        linkStyles({ variant, className: resolvedClassName }),
      )}
    />
  )
}

function ClientStyledLink({ onKeyDown, ...props }: StyledLinkProps) {
  return (
    <StyledLink
      {...props}
      onKeyDown={(event) => {
        preventNativeLinkActivation(event)
        onKeyDown?.(event)
      }}
    />
  )
}

const RouterLink = createLink(ClientStyledLink)

export interface ExternalLinkProps extends StyledLinkProps {
  href: string
  to?: never
}

type InternalLinkProps = ComponentProps<typeof RouterLink>

const isExternalLink = (
  props: ExternalLinkProps | InternalLinkProps,
): props is ExternalLinkProps => props.to === undefined && 'href' in props

const webUrl = /^https?:\/\//

function ExternalLink({ children, ...props }: ExternalLinkProps) {
  if (!webUrl.test(props.href)) {
    return <StyledLink {...props}>{children}</StyledLink>
  }

  return (
    <StyledLink target="_blank" rel="noopener noreferrer" {...props}>
      {composeRenderProps(children, (resolvedChildren) => (
        <>
          {resolvedChildren}
          <ArrowUpRight
            aria-hidden
            className="ml-0.5 inline size-3.5 shrink-0"
          />
          <span className="sr-only">{m.common_opens_in_new_tab()}</span>
        </>
      ))}
    </StyledLink>
  )
}

export function Link(props: ExternalLinkProps): ReactElement
export function Link<
  TRouter extends AnyRouter = RegisteredRouter,
  const TFrom extends string = string,
  const TTo extends string | undefined = undefined,
  const TMaskFrom extends string = TFrom,
  const TMaskTo extends string = '',
>(
  props: LinkComponentProps<
    typeof StyledLink,
    TRouter,
    TFrom,
    TTo,
    TMaskFrom,
    TMaskTo
  > & { href?: never },
): ReactElement
export function Link(props: ExternalLinkProps | InternalLinkProps) {
  if (isExternalLink(props)) {
    return <ExternalLink {...props} />
  }

  return <RouterLink {...props} />
}
