import { ErrorCode, McpError } from '@modelcontextprotocol/sdk/types.js'
import * as Sentry from '@sentry/tanstackstart-react'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import type { ReadResourceResult } from '@modelcontextprotocol/sdk/types.js'

import { captureErrorOnce } from '#/integrations/sentry/capture-error'

export const resourceFailureMessage =
  'The resource could not be read because of an internal error. Try again later.'

type ResourceDefinition = {
  name: string
  uri: string
  title: string
  description: string
  mimeType: string
  read: () => ReadResourceResult | Promise<ReadResourceResult>
}

export function registerResource(
  server: McpServer,
  { name, uri, read, ...metadata }: ResourceDefinition,
) {
  async function readSafely() {
    try {
      return await Sentry.startSpan(
        {
          name: `MCP resource ${name}`,
          op: 'mcp.server',
          attributes: { 'mcp.resource.uri': uri },
        },
        async () => read(),
      )
    } catch (error) {
      captureErrorOnce(error)
      throw new McpError(ErrorCode.InternalError, resourceFailureMessage)
    }
  }

  server.registerResource(name, uri, metadata, readSafely)
}
