import { site } from '#/content/site'
import { env } from '#/env'
import {
  contactRateLimit,
  createMessageSender,
  defaultContactSender,
} from '#/integrations/email/contact-message'
import { selectEmailTransport } from '#/integrations/email/send-email'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import type { ContactFormOutput } from '#/utils/contact-form'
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

export function sendContactMessage(
  input: ContactFormOutput,
  clientKey: string,
) {
  return contactSender()(input, clientKey)
}
