import { CircleAlert } from 'lucide-react'
import { FieldError, Input, Label, TextField } from 'react-aria-components'

import { fieldStyles } from '#/pages/contact/private/contact-form/private/fieldStyles'

const { root, label, control, error: errorStyles } = fieldStyles()

export interface TextInputFieldProps {
  name: string
  label: string
  placeholder: string
  type: 'text' | 'email'
  autoComplete: string
  maxLength?: number
  value: string
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

export function TextInputField({
  name,
  label: labelText,
  placeholder,
  type,
  autoComplete,
  maxLength,
  value,
  error,
  onChange,
  onBlur,
}: TextInputFieldProps) {
  return (
    <TextField
      name={name}
      type={type}
      autoComplete={autoComplete}
      maxLength={maxLength}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      isInvalid={error !== undefined}
      className={root()}
    >
      <Label className={label()}>{labelText}</Label>
      <Input
        aria-required
        placeholder={placeholder}
        inputMode={type === 'email' ? 'email' : undefined}
        className={control({ className: 'h-12' })}
      />
      <FieldError className={errorStyles()}>
        <CircleAlert aria-hidden className="mt-0.75 size-3.5 flex-none" />
        {error}
      </FieldError>
    </TextField>
  )
}
