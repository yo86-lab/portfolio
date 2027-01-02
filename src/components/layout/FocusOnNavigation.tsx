import { useRouter } from '@tanstack/react-router'
import { useEffect } from 'react'

import { focusPageTitle } from '#/utils/page-title'

export function FocusOnNavigation() {
  const router = useRouter()

  useEffect(
    () =>
      router.subscribe('onRendered', ({ fromLocation, pathChanged }) => {
        if (fromLocation && pathChanged) focusPageTitle(document)
      }),
    [router],
  )

  return null
}
