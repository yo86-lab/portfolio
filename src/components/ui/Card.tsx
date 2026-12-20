import type { ComponentProps } from 'react'

import { tv } from '#/utils/tv'

export const cardStyles = tv({
  base: 'rounded-card border border-border bg-surface p-6',
})

export function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cardStyles({ className })} />
}
