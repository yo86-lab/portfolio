import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

export const mcpServerInfo = { name: 'portfolio', version: '0.0.0' }

export function createMcpServer() {
  return new McpServer(mcpServerInfo, { capabilities: { tools: {} } })
}
