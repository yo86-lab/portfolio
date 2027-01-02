import { ResendRefusal } from '#/integrations/email/send-email'
import type { ContactAddresses } from '#/integrations/email/contact-message'
import type { Email, EmailTransport } from '#/integrations/email/send-email'
import type { RateLimiter } from '#/utils/rate-limit'

const hourMs = 60 * 60 * 1000

export const agentClientRateLimit = { limit: 3, windowMs: hourMs }

export const agentGlobalRateLimit = { limit: 20, windowMs: 24 * hourMs }

const globalKey = 'all'

export interface AgentMessage {
  name: string
  email: string
  subject: string
  message: string
}

export type AgentMessageResult =
  | { status: 'sent' }
  | { status: 'rate_limited'; retryAfterMs: number }
  | { status: 'failed' }

export type AgentMessageSender = (
  message: AgentMessage,
  clientKey: string,
) => Promise<AgentMessageResult>

export function agentEmail(
  { name, email, subject, message }: AgentMessage,
  { from, to }: ContactAddresses,
): Email {
  return {
    from,
    to,
    replyTo: email,
    subject: `[Portfolio MCP] ${subject}`,
    text: [
      message,
      '',
      `Sent by an AI agent through the portfolio MCP server, on behalf of ${name} <${email}> (address not verified).`,
    ].join('\n'),
  }
}

function failureReason(error: unknown) {
  if (error instanceof ResendRefusal) return `Resend answered ${error.status}`
  return error instanceof Error ? error.name : 'unknown error'
}

export function anonymousFailure(error: unknown) {
  return new Error(`Agent email not sent: ${failureReason(error)}`)
}

export interface AgentMessageSenderOptions extends ContactAddresses {
  transport: EmailTransport
  clientRateLimit: RateLimiter
  globalRateLimit: RateLimiter
  report: (error: Error) => void
}

export function createAgentMessageSender({
  transport,
  clientRateLimit,
  globalRateLimit,
  report,
  ...addresses
}: AgentMessageSenderOptions): AgentMessageSender {
  const takeQuota = (clientKey: string) => {
    const clientQuota = clientRateLimit(clientKey)
    return clientQuota.allowed ? globalRateLimit(globalKey) : clientQuota
  }

  return async (message, clientKey) => {
    const quota = takeQuota(clientKey)
    if (!quota.allowed) {
      return { status: 'rate_limited', retryAfterMs: quota.retryAfterMs }
    }

    try {
      await transport(agentEmail(message, addresses))
      return { status: 'sent' }
    } catch (error) {
      report(anonymousFailure(error))
      return { status: 'failed' }
    }
  }
}
