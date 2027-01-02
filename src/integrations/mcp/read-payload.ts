import { readRequestBody } from '@modelcontextprotocol/sdk/server/requestBody.js'

export type Payload =
  | { status: 'parsed'; content: unknown }
  | { status: 'unreadable' }
  | { status: 'tooLarge' }

export async function readPayload(
  request: Request,
  maxBytes: number,
): Promise<Payload> {
  try {
    const body = await readRequestBody(request, maxBytes)
    if (body.tooLarge) return { status: 'tooLarge' }
    return { status: 'parsed', content: JSON.parse(body.text) }
  } catch {
    return { status: 'unreadable' }
  }
}

export const countMessages = (payload: Payload) =>
  payload.status === 'parsed' && Array.isArray(payload.content)
    ? Math.max(payload.content.length, 1)
    : 1
