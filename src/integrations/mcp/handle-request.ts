import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'

import { preflightResponse, withCors } from '#/integrations/mcp/cors'
import {
  batchTooLarge,
  bodyTooLarge,
  internalError,
  methodNotAllowed,
  parseError,
  tooManyRequests,
} from '#/integrations/mcp/errors'
import { countMessages, readPayload } from '#/integrations/mcp/read-payload'
import { createRateLimiter } from '#/utils/rate-limit'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { RateLimitOptions } from '#/utils/rate-limit'

export const mcpRateLimit = { limit: 60, windowMs: 60 * 1000 }

export const maxBodyBytes = 64 * 1024

type McpRequestHandlerOptions = {
  createServer: () => McpServer
  report: (error: unknown) => void
  rateLimit?: RateLimitOptions
}

async function respondStatelessly(
  request: Request,
  parsedBody: unknown,
  server: McpServer,
) {
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  })

  try {
    await server.connect(transport)
    return await transport.handleRequest(request, { parsedBody })
  } finally {
    await server.close()
  }
}

export function createMcpRequestHandler({
  createServer,
  report,
  rateLimit = mcpRateLimit,
}: McpRequestHandlerOptions) {
  const hit = createRateLimiter(rateLimit)

  async function answerPost(request: Request, clientKey: string) {
    const payload = await readPayload(request, maxBodyBytes)
    const messageCount = countMessages(payload)
    const isBatchTooLarge = messageCount > rateLimit.limit

    const quota = hit(clientKey, isBatchTooLarge ? 1 : messageCount)
    if (!quota.allowed) return tooManyRequests(quota.retryAfterMs)

    if (payload.status === 'tooLarge') return bodyTooLarge(maxBodyBytes)
    if (payload.status === 'unreadable') return parseError()
    if (isBatchTooLarge) return batchTooLarge(rateLimit.limit)

    return respondStatelessly(request, payload.content, createServer())
  }

  async function answer(request: Request, clientKey: string) {
    if (request.method === 'OPTIONS') return preflightResponse()
    if (request.method !== 'POST') return methodNotAllowed()

    try {
      return await answerPost(request, clientKey)
    } catch (error) {
      report(error)
      return internalError()
    }
  }

  return async function handleMcpRequest(request: Request, clientKey: string) {
    return withCors(await answer(request, clientKey))
  }
}
