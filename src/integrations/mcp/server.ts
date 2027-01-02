import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { instructions } from '#/integrations/mcp/instructions'
import { registerResumeResource } from '#/integrations/mcp/resources/resume'
import { registerBackgroundTool } from '#/integrations/mcp/tools/background'
import { registerContactTool } from '#/integrations/mcp/tools/contact'
import { registerProfileTool } from '#/integrations/mcp/tools/profile'
import { registerProjectTools } from '#/integrations/mcp/tools/projects'

export const mcpServerInfo = { name: 'portfolio', version: '0.0.0' }

export function createMcpServer() {
  const server = new McpServer(mcpServerInfo, { instructions })
  registerProfileTool(server)
  registerProjectTools(server)
  registerBackgroundTool(server)
  registerContactTool(server)
  registerResumeResource(server)
  return server
}
