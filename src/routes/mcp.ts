import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { createFileRoute } from '@tanstack/react-router'

import { handleMcpRequest } from '#/utils/mcp-handler'

const server = new McpServer(
  {
    name: 'portfolio',
    version: '1.0.0',
  },
  // Declared up front so tools/list answers before any tool is registered.
  { capabilities: { tools: {} } },
)

export const Route = createFileRoute('/mcp')({
  server: {
    handlers: {
      POST: async ({ request }) => handleMcpRequest(request, server),
    },
  },
})
