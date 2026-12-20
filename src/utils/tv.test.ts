import { describe, expect, it } from 'vitest'
import { tv } from './tv'

describe('tv', () => {
  const box = tv({
    base: 'rounded-control px-4 tracking-heading',
    variants: {
      tone: {
        muted: 'text-muted-foreground',
        accent: 'text-accent',
      },
    },
    defaultVariants: { tone: 'muted' },
  })

  it('applies the default variant', () => {
    expect(box()).toBe(
      'rounded-control px-4 tracking-heading text-muted-foreground',
    )
  })

  it('applies the chosen variant', () => {
    expect(box({ tone: 'accent' })).toBe(
      'rounded-control px-4 tracking-heading text-accent',
    )
  })

  it('lets a class name override the design token classes', () => {
    expect(box({ className: 'rounded-card tracking-tight px-2' })).toBe(
      'text-muted-foreground rounded-card tracking-tight px-2',
    )
  })
})
