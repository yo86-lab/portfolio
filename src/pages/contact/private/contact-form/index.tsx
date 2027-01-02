import { revalidateLogic, useForm } from '@tanstack/react-form'
import { Send } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Form } from 'react-aria-components'

import { SendError } from '#/pages/contact/private/contact-form/private/SendError'
import type { SendErrorReason } from '#/pages/contact/private/contact-form/private/SendError'
import { SentPanel } from '#/pages/contact/private/contact-form/private/SentPanel'
import { submitContactForm } from '#/pages/contact/private/contact-form/private/submit-contact-form'
import type { SendMessageStatus } from '#/integrations/email/contact-message'
import { MessageField } from '#/pages/contact/private/contact-form/private/MessageField'
import { SubjectField } from '#/pages/contact/private/contact-form/private/SubjectField'
import { TextInputField } from '#/pages/contact/private/contact-form/private/TextInputField'
import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { m } from '#/paraglide/messages'
import {
  contactFormSchema,
  contactLimits,
  emptyContactForm,
  firstContactError,
} from '#/utils/contact-form'
import type { ContactError, ContactFormInput } from '#/utils/contact-form'

const errorMessages: Record<ContactError, () => string> = {
  name_required: m.contact_name_error_required,
  name_max: () => m.contact_name_error_max({ max: contactLimits.nameMax }),
  email_invalid: m.contact_email_error,
  subject_required: m.contact_subject_error,
  message_min: () =>
    m.contact_message_error_min({ min: contactLimits.messageMin }),
  message_max: () =>
    m.contact_message_error_max({ max: contactLimits.messageMax }),
}

const errorText = (issues: readonly unknown[]) => {
  const error = firstContactError(issues)
  return error && errorMessages[error]()
}

const fieldOrder = ['name', 'email', 'subject', 'message'] as const

type FieldName = (typeof fieldOrder)[number]

const focusField = (form: HTMLFormElement | null, name: FieldName) => {
  form?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus()
}

const sendStatus = async (value: ContactFormInput) => {
  try {
    const { status } = await submitContactForm({ data: value })
    return status
  } catch {
    return 'failed' satisfies SendMessageStatus
  }
}

export function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<SendMessageStatus>()

  const form = useForm({
    defaultValues: emptyContactForm satisfies ContactFormInput,
    validationLogic: revalidateLogic({
      mode: 'submit',
      modeAfterSubmission: 'change',
    }),
    validators: { onDynamic: contactFormSchema },
    onSubmit: async ({ value }) => {
      setStatus(undefined)
      setStatus(await sendStatus(value))
    },
    onSubmitInvalid: ({ formApi }) => {
      const invalidField = fieldOrder.find(
        (name) => formApi.getFieldMeta(name)?.errors.length,
      )
      if (invalidField) focusField(formRef.current, invalidField)
    },
  })

  return (
    <section
      aria-labelledby="contact-form-title"
      className="flex min-w-0 flex-[1_1_37.5rem] flex-col gap-6 rounded-card border border-border bg-surface p-5 shadow-[0_24px_48px_-32px_--alpha(var(--color-foreground)/25%)] sm:gap-7 sm:p-8"
    >
      <div className="flex flex-col gap-1.5">
        <Heading.H2
          id="contact-form-title"
          size="md"
          className="leading-snug sm:text-[22px]"
        >
          {m.contact_form_title()}
        </Heading.H2>
        {status !== 'sent' && (
          <Text tone="muted" size="sm">
            {m.contact_form_required()}
          </Text>
        )}
      </div>
      {status === 'sent' ? (
        <SentPanel
          onSendAnother={() => {
            form.reset()
            flushSync(() => setStatus(undefined))
            focusField(formRef.current, 'name')
          }}
        />
      ) : (
        <Form
          ref={formRef}
          method="post"
          aria-labelledby="contact-form-title"
          validationBehavior="aria"
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit()
          }}
          className="relative flex flex-col gap-5 sm:gap-6"
        >
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
            <form.Field name="name">
              {(field) => (
                <TextInputField
                  name={field.name}
                  type="text"
                  autoComplete="name"
                  maxLength={contactLimits.nameMax}
                  label={m.contact_name_label()}
                  placeholder={m.contact_name_placeholder()}
                  value={field.state.value}
                  error={errorText(field.state.meta.errors)}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              )}
            </form.Field>
            <form.Field name="email">
              {(field) => (
                <TextInputField
                  name={field.name}
                  type="email"
                  autoComplete="email"
                  label={m.contact_email_label()}
                  placeholder={m.contact_email_placeholder()}
                  value={field.state.value}
                  error={errorText(field.state.meta.errors)}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              )}
            </form.Field>
          </div>
          <form.Field name="subject">
            {(field) => (
              <SubjectField
                value={field.state.value}
                error={errorText(field.state.meta.errors)}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </form.Field>
          <form.Field name="message">
            {(field) => (
              <MessageField
                value={field.state.value}
                error={errorText(field.state.meta.errors)}
                onChange={field.handleChange}
                onBlur={field.handleBlur}
              />
            )}
          </form.Field>
          <form.Field name="website">
            {(field) => (
              <div aria-hidden className="sr-only">
                <label htmlFor="contact-website">
                  {m.contact_honeypot_label()}
                </label>
                <input
                  id="contact-website"
                  name={field.name}
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              </div>
            )}
          </form.Field>
          {status && <SendError reason={status satisfies SendErrorReason} />}
          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-6 sm:gap-y-4 sm:pt-2">
            <Text tone="muted" size="sm" className="max-w-[40ch]">
              {m.contact_privacy()}
            </Text>
            <form.Subscribe selector={(state) => state.isSubmitting}>
              {(isSubmitting) => (
                <Button
                  type="submit"
                  isPending={isSubmitting}
                  className="h-12 min-w-54 gap-2.5 px-5.5 data-pending:cursor-wait data-pending:opacity-70"
                >
                  {isSubmitting
                    ? m.contact_submit_pending()
                    : m.contact_submit()}
                  <Send aria-hidden className="size-4" />
                </Button>
              )}
            </form.Subscribe>
          </div>
        </Form>
      )}
    </section>
  )
}
