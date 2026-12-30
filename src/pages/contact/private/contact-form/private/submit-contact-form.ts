import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'

import { env } from '#/env'
import { sendContactMessage } from '#/integrations/email/send-contact-message'
import { clientIp } from '#/utils/client-ip'
import { contactFormSchema } from '#/utils/contact-form'

export const submitContactForm = createServerFn({ method: 'POST' })
  .validator(contactFormSchema)
  .handler(({ data }) =>
    Sentry.startSpan({ name: 'Sending contact message' }, () =>
      sendContactMessage(
        data,
        clientIp({
          trustedHeader: env.TRUST_PROXY_HEADER,
          readHeader: (name) => getRequestHeader(name),
          socketIp: getRequestIP(),
        }),
      ),
    ),
  )
