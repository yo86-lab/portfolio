import { describe, expect, it, vi } from 'vitest'

import { preventNativeLinkActivation } from './client-navigation'

function keyPress(overrides = {}) {
  return {
    key: 'Enter',
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    preventDefault: vi.fn(),
    ...overrides,
  }
}

describe('preventNativeLinkActivation', () => {
  it('keeps the browser from loading the page on Enter', () => {
    const event = keyPress()

    preventNativeLinkActivation(event)

    expect(event.preventDefault).toHaveBeenCalledOnce()
  })

  it.each([
    { key: 'Tab' },
    { altKey: true },
    { ctrlKey: true },
    { metaKey: true },
    { shiftKey: true },
  ])('leaves %o to the browser', (overrides) => {
    const event = keyPress(overrides)

    preventNativeLinkActivation(event)

    expect(event.preventDefault).not.toHaveBeenCalled()
  })
})
