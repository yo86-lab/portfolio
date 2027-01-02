import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerProjectTools } from '#/integrations/mcp/tools/projects'

export const mcpServerInfo = { name: 'portfolio', version: '0.0.0' }

export function createMcpServer() {
  const server = new McpServer(mcpServerInfo)
  registerProjectTools(server)
  return server
}
