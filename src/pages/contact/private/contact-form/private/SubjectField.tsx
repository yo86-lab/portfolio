import { Check, CircleAlert } from 'lucide-react'
import { FieldError, Label, Radio, RadioGroup } from 'react-aria-components'

import { fieldStyles } from '#/pages/contact/private/contact-form/private/fieldStyles'
import { m } from '#/paraglide/messages'
import { contactSubjects } from '#/pages/contact/private/contact-form/private/schema'
import type { ContactSubject } from '#/pages/contact/private/contact-form/private/schema'

const { root, label, error: errorStyles } = fieldStyles()

const subjectLabels: Record<ContactSubject, () => string> = {
  job: m.contact_subject_job,
  project: m.contact_subject_project,
  question: m.contact_subject_question,
  other: m.contact_subject_other,
}

export interface SubjectFieldProps {
  value: string
  error: string | undefined
  onChange: (value: string) => void
  onBlur: () => void
}

export function SubjectField({
  value,
  error,
  onChange,
  onBlur,
}: SubjectFieldProps) {
  return (
    <RadioGroup
      name="subject"
      value={value || null}
      onChange={onChange}
      onBlur={onBlur}
      isInvalid={error !== undefined}
      className={root({ className: 'gap-2.5' })}
    >
      <Label className={label()}>{m.contact_subject_label()}</Label>
      <div className="flex flex-wrap gap-2">
        {contactSubjects.map((subject) => (
          <Radio
            key={subject}
            value={subject}
            className="group inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-border bg-background px-4 text-[15px] font-medium text-foreground outline-accent transition-colors data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-hovered:border-accent data-invalid:border-danger data-selected:border-accent data-selected:bg-accent/12 data-selected:text-accent"
          >
            <Check
              aria-hidden
              strokeWidth={2.25}
              className="hidden size-4 group-data-selected:inline"
            />
            {subjectLabels[subject]()}
          </Radio>
        ))}
      </div>
      <FieldError className={errorStyles()}>
        <CircleAlert aria-hidden className="mt-0.75 size-3.5 flex-none" />
        {error}
      </FieldError>
    </RadioGroup>
  )
}
