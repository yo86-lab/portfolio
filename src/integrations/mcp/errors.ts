import { ErrorCode } from '@modelcontextprotocol/sdk/types.js'

const genericServerErrorCode = -32000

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

export const methodNotAllowed = () =>
  jsonRpcError(405, genericServerErrorCode, 'Method not allowed', {
    Allow: 'POST, OPTIONS',
  })

export const parseError = () =>
  jsonRpcError(400, ErrorCode.ParseError, 'Parse error: Invalid JSON')

export const batchTooLarge = (maxMessages: number) =>
  jsonRpcError(
    400,
    ErrorCode.InvalidRequest,
    `Batch must not exceed ${maxMessages} messages`,
  )

export const bodyTooLarge = (maxBytes: number) =>
  jsonRpcError(
    413,
    genericServerErrorCode,
    `Request body must not exceed ${maxBytes} bytes`,
  )

export const tooManyRequests = (retryAfterMs: number) =>
  jsonRpcError(429, genericServerErrorCode, 'Too many requests', {
    'Retry-After': String(Math.ceil(retryAfterMs / 1000)),
  })

export const internalError = () =>
  jsonRpcError(500, ErrorCode.InternalError, 'Internal server error')
