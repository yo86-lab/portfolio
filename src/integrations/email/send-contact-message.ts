import { env } from '#/env'
import { contactAddresses } from '#/integrations/email/contact-addresses.server'
import {
  contactRateLimit,
  createMessageSender,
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
    ...contactAddresses(),
  }))

export function sendContactMessage(
  input: ContactFormOutput,
  clientKey: string,
) {
  return contactSender()(input, clientKey)
}
