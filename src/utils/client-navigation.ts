interface KeyPress {
  key: string
  altKey: boolean
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  preventDefault: () => void
}

export function preventNativeLinkActivation(event: KeyPress) {
  const hasModifier =
    event.altKey || event.ctrlKey || event.metaKey || event.shiftKey

  if (event.key === 'Enter' && !hasModifier) event.preventDefault()
}
