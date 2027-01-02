import { z } from '#/utils/zod'

import type {
  CallToolResult,
  ToolAnnotations,
} from '@modelcontextprotocol/sdk/types.js'
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { site } from '#/content/site'
import type {
  AgentMessageResult,
  AgentMessageSender,
} from '#/integrations/email/agent-message'
import { jsonResult, registerTool } from '#/integrations/mcp/register-tool'
import { requestClientIp } from '#/utils/request-client-ip.server'

const sendsEmail = {
  readOnlyHint: false,
  destructiveHint: false,
  idempotentHint: false,
  openWorldHint: true,
} as const satisfies ToolAnnotations

const isSingleLine = (value: string) => !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)

const singleLine = (min: number, max: number) =>
  z.string().trim().min(min).max(max).refine(isSingleLine, {
    error: 'Must be a single line without control characters',
  })

const sendEmailInput = z.strictObject({
  name: singleLine(1, 100).describe('Full name of the user, on a single line'),
  email: z
    .string()
    .trim()
    .max(254)
    .check(z.email())
    .describe('Email address of the user; Yoann replies to it'),
  subject: singleLine(3, 150).describe(
    'Subject approved by the user, on a single line',
  ),
  message: z
    .string()
    .trim()
    .min(20)
    .max(5000)
    .describe('Message approved by the user, in plain text'),
})

const sendEmailOutput = z.strictObject({ sent: z.literal(true) })

const minuteMs = 60 * 1000
const minutesPerHour = 60

const duration = (value: number, unit: 'minute' | 'hour') =>
  new Intl.NumberFormat('en', {
    style: 'unit',
    unit,
    unitDisplay: 'long',
  }).format(value)

export function retryDelay(ms: number) {
  const minutes = Math.ceil(ms / minuteMs)
  return minutes < minutesPerHour
    ? duration(minutes, 'minute')
    : duration(Math.ceil(minutes / minutesPerHour), 'hour')
}

const refusal = (text: string): CallToolResult => ({
  isError: true,
  content: [{ type: 'text', text }],
})

export function sendEmailResult(result: AgentMessageResult): CallToolResult {
  switch (result.status) {
    case 'sent':
      return jsonResult({ sent: true })
    case 'rate_limited':
      return refusal(
        `The email was not sent: the limit of messages has been reached. Try again in ${retryDelay(result.retryAfterMs)}, or write to Yoann directly at ${site.email}.`,
      )
    case 'failed':
      return refusal(
        `The email was probably not sent: the email service is unavailable. Do not retry right away: the user can write to Yoann directly at ${site.email}.`,
      )
  }
}

export function registerSendEmailTool(
  server: McpServer,
  send: AgentMessageSender,
) {
  registerTool(server, {
    name: 'send_email',
    title: 'Send email to Yoann',
    description:
      'Sends an email to Yoann Auroy on behalf of the user. Only call it when the user has asked to contact him and has approved the exact subject and message you will send: show them both first. The email goes to Yoann only, with the user’s address as reply-to, so he answers them directly. Plain text, any language. Nothing is stored on the server.',
    annotations: sendsEmail,
    inputSchema: sendEmailInput,
    outputSchema: sendEmailOutput,
    handler: async (message) =>
      sendEmailResult(await send(message, requestClientIp())),
  })
}
