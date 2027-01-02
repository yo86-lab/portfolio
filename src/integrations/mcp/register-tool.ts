import * as Sentry from '@sentry/tanstackstart-react'

import type {
  McpServer,
  ToolCallback,
} from '@modelcontextprotocol/sdk/server/mcp.js'
import type {
  CallToolResult,
  ToolAnnotations,
} from '@modelcontextprotocol/sdk/types.js'
import type { z } from '#/utils/zod'

import { captureErrorOnce } from '#/integrations/sentry/capture-error'

export const readOnly = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const satisfies ToolAnnotations

export const toolFailureMessage =
  'The tool failed because of an internal error. Try again later.'

type ToolDefinition<TInput extends z.ZodObject> = {
  name: string
  title: string
  description: string
  annotations: ToolAnnotations
  inputSchema: TInput
  outputSchema?: z.ZodObject
  spanAttributes?: (args: z.output<TInput>) => Record<string, string>
  handler: (args: z.output<TInput>) => CallToolResult | Promise<CallToolResult>
}

export function jsonResult(data: Record<string, unknown>): CallToolResult {
  return {
    structuredContent: data,
    content: [{ type: 'text', text: JSON.stringify(data) }],
  }
}

export function registerTool<TInput extends z.ZodObject>(
  server: McpServer,
  { name, spanAttributes, handler, ...config }: ToolDefinition<TInput>,
) {
  async function run(args: z.output<TInput>) {
    const result = await handler(args)
    if (!result.isError) config.outputSchema?.parse(result.structuredContent)
    return result
  }

  async function runSafely(args: z.output<TInput>): Promise<CallToolResult> {
    try {
      return await Sentry.startSpan(
        {
          name: `MCP tool ${name}`,
          op: 'mcp.server',
          attributes: { 'mcp.tool.name': name, ...spanAttributes?.(args) },
        },
        () => run(args),
      )
    } catch (error) {
      captureErrorOnce(error)
      return {
        isError: true,
        content: [{ type: 'text', text: toolFailureMessage }],
      }
    }
  }

  server.registerTool(name, config, runSafely as ToolCallback<TInput>)
}
