import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'

import { sendContactMessage } from '#/integrations/email/send-contact-message'
import { contactFormSchema } from '#/utils/contact-form'
import { requestClientIp } from '#/utils/request-client-ip.server'

export const submitContactForm = createServerFn({ method: 'POST' })
  .validator(contactFormSchema)
  .handler(({ data }) =>
    Sentry.startSpan({ name: 'Sending contact message' }, () =>
      sendContactMessage(data, requestClientIp()),
    ),
  )
