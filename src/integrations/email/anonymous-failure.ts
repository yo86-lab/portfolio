import { ResendRefusal } from '#/integrations/email/send-email'

export type EmailOrigin = 'Agent' | 'Contact form'

function failureReason(error: unknown) {
  if (error instanceof ResendRefusal) return `Resend answered ${error.status}`
  return error instanceof Error ? error.name : 'unknown error'
}

export function anonymousFailure(origin: EmailOrigin, error: unknown) {
  return new Error(`${origin} email not sent: ${failureReason(error)}`)
}
