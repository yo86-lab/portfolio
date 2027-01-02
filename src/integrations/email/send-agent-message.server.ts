import {
  agentClientRateLimit,
  agentGlobalRateLimit,
  createAgentMessageSender,
} from '#/integrations/email/agent-message'
import { contactAddresses } from '#/integrations/email/contact-addresses.server'
import { createResendTransport } from '#/integrations/email/send-email'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import { createRateLimiter } from '#/utils/rate-limit'

const clientRateLimit = createRateLimiter(agentClientRateLimit)
const globalRateLimit = createRateLimiter(agentGlobalRateLimit)

export function resendAgentMessageSender(apiKey: string) {
  return createAgentMessageSender({
    transport: createResendTransport(apiKey),
    clientRateLimit,
    globalRateLimit,
    report: captureErrorOnce,
    ...contactAddresses(),
  })
}
