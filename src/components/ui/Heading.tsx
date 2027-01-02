import { Heading as AriaHeading } from 'react-aria-components'
import type { HeadingProps as AriaHeadingProps } from 'react-aria-components'
import type { Ref } from 'react'
import type { VariantProps } from 'tailwind-variants'

import { tv } from '#/utils/tv'

export const headingStyles = tv({
  base: 'text-balance wrap-break-word text-foreground outline-none',
  variants: {
    size: {
      display: 'text-4xl sm:text-5xl',
      xl: 'text-3xl',
      lg: 'text-2xl',
      md: 'text-xl',
      sm: 'text-lg',
    },
  },
})

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

type HeadingSize = NonNullable<VariantProps<typeof headingStyles>['size']>

const sizeByLevel: Record<HeadingLevel, HeadingSize> = {
  1: 'xl',
  2: 'lg',
  3: 'md',
  4: 'sm',
  5: 'sm',
  6: 'sm',
}

export interface HeadingProps extends Omit<AriaHeadingProps, 'level'> {
  size?: HeadingSize
  ref?: Ref<HTMLHeadingElement>
}

function createHeading(level: HeadingLevel) {
  function LevelHeading({
    size = sizeByLevel[level],
    className,
    ...props
  }: HeadingProps) {
    return (
      <AriaHeading
        tabIndex={level === 1 ? -1 : undefined}
        {...props}
        level={level}
        className={headingStyles({ size, className })}
      />
    )
  }

  LevelHeading.displayName = `Heading.H${level}`

  return LevelHeading
}

export const Heading = {
  H1: createHeading(1),
  H2: createHeading(2),
  H3: createHeading(3),
  H4: createHeading(4),
  H5: createHeading(5),
  H6: createHeading(6),
}
