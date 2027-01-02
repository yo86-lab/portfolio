import { describe, expect, it } from 'vitest'

import { fieldStyles } from './fieldStyles'

describe('fieldStyles', () => {
  it('gives each part of a field its classes', () => {
    const { root, label, control, error } = fieldStyles()

    expect(root()).toContain('flex-col')
    expect(label()).toContain('font-medium')
    expect(control()).toContain('data-invalid:border-danger')
    expect(error()).toContain('text-danger')
  })

  it('merges extra classes into a part', () => {
    expect(fieldStyles().control({ className: 'h-12' })).toContain('h-12')
  })
})
