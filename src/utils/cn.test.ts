import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('joins strings, arrays and objects, skipping falsy values', () => {
    expect(
      cn('flex', ['items-center', null], { 'gap-2': true, hidden: false }),
    ).toBe('flex items-center gap-2')
  })

  it('keeps the last of two conflicting Tailwind classes', () => {
    expect(cn('px-2 text-sm', 'px-4')).toBe('text-sm px-4')
  })

  it('keeps the last of two conflicting design token classes', () => {
    expect(
      cn('rounded-control tracking-heading', 'rounded-card tracking-tight'),
    ).toBe('rounded-card tracking-tight')
  })

  it('returns an empty string without classes', () => {
    expect(cn(undefined, false)).toBe('')
  })
})
