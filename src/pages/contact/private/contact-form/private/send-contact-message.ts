import * as Sentry from '@sentry/tanstackstart-react'
import { createServerFn } from '@tanstack/react-start'
import { getRequestHeader, getRequestIP } from '@tanstack/react-start/server'

import { site } from '#/content/site'
import { env } from '#/env'
import { selectEmailTransport } from '#/integrations/email/send-email'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import { contactFormSchema } from '#/pages/contact/private/contact-form/private/schema'
import {
  contactRateLimit,
  createMessageSender,
  defaultContactSender,
} from '#/pages/contact/private/contact-form/private/send-message'
import { clientIp } from '#/utils/client-ip'
import { createRateLimiter } from '#/utils/rate-limit'

const rateLimit = createRateLimiter(contactRateLimit)

let sender: ReturnType<typeof createMessageSender> | undefined

const contactSender = () =>
  (sender ??= createMessageSender({
    transport: selectEmailTransport({
      apiKey: env.RESEND_API_KEY,
      isProduction: env.VITE_SENTRY_ENVIRONMENT === 'production',
      report: captureErrorOnce,
    }),
    rateLimit,
    report: captureErrorOnce,
    from: env.CONTACT_FROM ?? defaultContactSender,
    to: env.CONTACT_TO ?? site.email,
  }))

export const sendContactMessage = createServerFn({ method: 'POST' })
  .validator(contactFormSchema)
  .handler(({ data }) =>
    Sentry.startSpan({ name: 'Sending contact message' }, () =>
      contactSender()(
        data,
        clientIp({
          trustedHeader: env.TRUST_PROXY_HEADER,
          readHeader: (name) => getRequestHeader(name),
          socketIp: getRequestIP(),
        }),
      ),
    ),
  )
