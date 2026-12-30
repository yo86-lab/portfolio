import { CircleAlert } from 'lucide-react'
import { FieldError } from 'react-aria-components'

import { fieldStyles } from '#/pages/contact/private/contact-form/private/fieldStyles'

const { error: errorStyles } = fieldStyles()

export interface ErrorMessageProps {
  children: string | undefined
}

export function ErrorMessage({ children }: ErrorMessageProps) {
  return (
    <FieldError className={errorStyles()}>
      <CircleAlert aria-hidden className="mt-0.75 size-3.5 flex-none" />
      {children}
    </FieldError>
  )
}
