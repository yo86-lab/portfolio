import { describe, expect, it, vi } from 'vitest'

import { focusPageTitle, recoverLostFocus } from './page-title'

function fakeDocument({ hasTitle = true, focusLost = true } = {}) {
  const focus = vi.fn()
  const body = {}
  const querySelector = vi.fn(() => (hasTitle ? { focus } : null))
  const document = {
    body,
    activeElement: focusLost ? body : {},
    querySelector,
  } as unknown as Document

  return { document, focus, querySelector }
}

describe('focusPageTitle', () => {
  it('focuses the title of the page without scrolling', () => {
    const { document, focus, querySelector } = fakeDocument()

    focusPageTitle(document)

    expect(querySelector).toHaveBeenCalledWith('main h1')
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })

  it('ignores a page without a title', () => {
    const { document } = fakeDocument({ hasTitle: false })

    expect(() => focusPageTitle(document)).not.toThrow()
  })
})

describe('recoverLostFocus', () => {
  it('moves a lost focus to the title', () => {
    const { document, focus } = fakeDocument()

    recoverLostFocus(document)

    expect(focus).toHaveBeenCalledOnce()
  })

  it('leaves the focus where the visitor put it', () => {
    const { document, focus } = fakeDocument({ focusLost: false })

    recoverLostFocus(document)

    expect(focus).not.toHaveBeenCalled()
  })
})
