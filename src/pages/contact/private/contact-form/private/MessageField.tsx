import { CircleAlert } from 'lucide-react'
import {
  FieldError,
  Label,
  Text,
  TextArea,
  TextField,
} from 'react-aria-components'

import { fieldStyles } from '#/pages/contact/private/contact-form/private/fieldStyles'
import { m } from '#/paraglide/messages'
import { contactLimits } from '#/utils/contact-form'

const { root, label, control, error: errorStyles } = fieldStyles()

const almostFullBelow = 100

function limitAnnouncement(length: number) {
  const remaining = contactLimits.messageMax - length

  if (remaining <= 0) {
    return m.contact_message_error_max({ max: contactLimits.messageMax })
  }
  return remaining < almostFullBelow
    ? m.contact_message_almost_full({ count: almostFullBelow })
    : ''
}

export interface MessageFieldProps {
  value: string
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

export function MessageField({
  value,
  error,
  onChange,
  onBlur,
}: MessageFieldProps) {
  const isInvalid = error !== undefined

  return (
    <TextField
      name="message"
      maxLength={contactLimits.messageMax}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      isInvalid={isInvalid}
      className={root()}
    >
      <Label className={label()}>{m.contact_message_label()}</Label>
      <TextArea
        aria-required
        rows={6}
        placeholder={m.contact_message_placeholder()}
        className={control({
          className: 'min-h-42 resize-y py-3 leading-relaxed',
        })}
      />
      <div className="flex items-start justify-between gap-4 text-sm">
        {isInvalid ? (
          <FieldError className={errorStyles()}>
            <CircleAlert aria-hidden className="mt-0.75 size-3.5 flex-none" />
            {error}
          </FieldError>
        ) : (
          <Text slot="description" className="text-muted-foreground">
            {m.contact_message_help({ min: contactLimits.messageMin })}
          </Text>
        )}
        <span className="flex-none font-mono text-[13px] text-muted-foreground">
          {m.contact_message_count({
            count: value.length,
            max: contactLimits.messageMax,
          })}
        </span>
      </div>
      <span role="status" className="sr-only">
        {limitAnnouncement(value.length)}
      </span>
    </TextField>
  )
}
