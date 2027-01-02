import { anonymousFailure } from '#/integrations/email/anonymous-failure'
import { isSpam } from '#/utils/contact-form'
import type { ContactFormOutput, ContactSubject } from '#/utils/contact-form'
import type { Email, EmailTransport } from '#/integrations/email/send-email'
import type { RateLimiter } from '#/utils/rate-limit'

export const sendMessageStatuses = ['sent', 'rate_limited', 'failed'] as const

export type SendMessageStatus = (typeof sendMessageStatuses)[number]

export interface SendMessageResult {
  status: SendMessageStatus
}

export const contactRateLimit = { limit: 5, windowMs: 15 * 60 * 1000 }

export const defaultContactSender = 'Portfolio <contact@yoannauroy.fr>'

const subjectLabels: Record<ContactSubject, string> = {
  job: 'Offre d’emploi',
  project: 'Projet',
  question: 'Question',
  other: 'Autre',
}

export interface ContactAddresses {
  from: string
  to: string
}

export function contactEmail(
  { name, email, subject, message }: ContactFormOutput,
  { from, to }: ContactAddresses,
): Email {
  return {
    from,
    to,
    replyTo: email,
    subject: `[Portfolio] ${subjectLabels[subject]} · ${name}`,
    text: [
      `Nom : ${name}`,
      `E-mail : ${email}`,
      `Sujet : ${subjectLabels[subject]}`,
      '',
      message,
    ].join('\n'),
  }
}

export interface MessageSenderOptions extends ContactAddresses {
  transport: EmailTransport
  rateLimit: RateLimiter
  report: (error: Error) => void
}

export function createMessageSender({
  transport,
  rateLimit,
  report,
  ...addresses
}: MessageSenderOptions) {
  return async (
    input: ContactFormOutput,
    clientKey: string,
  ): Promise<SendMessageResult> => {
    if (isSpam(input)) return { status: 'sent' }
    if (!rateLimit(clientKey).allowed) return { status: 'rate_limited' }

    try {
      await transport(contactEmail(input, addresses))
      return { status: 'sent' }
    } catch (error) {
      report(anonymousFailure('Contact form', error))
      return { status: 'failed' }
    }
  }
}
