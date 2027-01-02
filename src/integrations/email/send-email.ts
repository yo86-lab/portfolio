export interface Email {
  from: string
  to: string
  replyTo: string
  subject: string
  text: string
}

export type EmailTransport = (email: Email) => Promise<void>

export const resendEndpoint = 'https://api.resend.com/emails'

const resendTimeoutMs = 10_000

export class ResendRefusal extends Error {
  constructor(
    readonly status: number,
    body: string,
  ) {
    super(`Resend refused the email (${status}): ${body}`)
  }
}

export function createResendTransport(
  apiKey: string,
  fetcher: typeof fetch = fetch,
): EmailTransport {
  return async ({ from, to, replyTo, subject, text }) => {
    const response = await fetcher(resendEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: replyTo,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(resendTimeoutMs),
    })

    if (!response.ok) {
      throw new ResendRefusal(response.status, await response.text())
    }
  }
}

export function createLogTransport(
  log: (message: string) => void = console.info,
): EmailTransport {
  return async ({ to, subject }) => {
    log(`Email not sent, RESEND_API_KEY is not set: "${subject}" to ${to}`)
  }
}

export interface EmailTransportConfig {
  apiKey?: string
  isProduction: boolean
  report: (error: Error) => void
}

export function selectEmailTransport({
  apiKey,
  isProduction,
  report,
}: EmailTransportConfig): EmailTransport {
  if (apiKey) return createResendTransport(apiKey)

  if (isProduction) {
    report(new Error('RESEND_API_KEY is not set: emails are logged, not sent'))
  }
  return createLogTransport()
}
