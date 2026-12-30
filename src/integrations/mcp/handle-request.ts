import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js'
import { ErrorCode } from '@modelcontextprotocol/sdk/types.js'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

const genericServerErrorCode = -32000

type McpRequestHandlerOptions = {
  createServer: () => McpServer
  report: (error: unknown) => void
}

const jsonRpcError = (
  status: number,
  code: number,
  message: string,
  headers?: HeadersInit,
) =>
  Response.json(
    { jsonrpc: '2.0', error: { code, message }, id: null },
    { status, headers },
  )

const methodNotAllowed = () =>
  jsonRpcError(405, genericServerErrorCode, 'Method not allowed', {
    Allow: 'POST',
  })

const internalError = () =>
  jsonRpcError(500, ErrorCode.InternalError, 'Internal server error')

async function respondStatelessly(request: Request, server: McpServer) {
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  })

  try {
    await server.connect(transport)
    return await transport.handleRequest(request)
  } finally {
    await server.close()
  }
}

export function createMcpRequestHandler({
  createServer,
  report,
}: McpRequestHandlerOptions) {
  return async function handleMcpRequest(request: Request) {
    if (request.method !== 'POST') return methodNotAllowed()

    try {
      return await respondStatelessly(request, createServer())
    } catch (error) {
      report(error)
      return internalError()
    }
  }
}
