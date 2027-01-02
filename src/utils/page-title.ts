export function focusPageTitle(document: Document) {
  document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
}

export function recoverLostFocus(document: Document) {
  if (document.activeElement === document.body) {
    focusPageTitle(document)
  }
}
