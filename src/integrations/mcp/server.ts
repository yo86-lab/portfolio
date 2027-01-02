import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { env } from '#/env'
import { resendAgentMessageSender } from '#/integrations/email/send-agent-message.server'
import { serverInstructions } from '#/integrations/mcp/instructions'
import { registerResumeResource } from '#/integrations/mcp/resources/resume'
import { registerBackgroundTool } from '#/integrations/mcp/tools/background'
import { registerContactTool } from '#/integrations/mcp/tools/contact'
import { registerProfileTool } from '#/integrations/mcp/tools/profile'
import { registerProjectTools } from '#/integrations/mcp/tools/projects'
import { registerSendEmailTool } from '#/integrations/mcp/tools/send-email'

export const mcpServerInfo = { name: 'portfolio', version: '0.0.0' }

export function createMcpServer() {
  const emailApiKey = env.RESEND_API_KEY
  const server = new McpServer(mcpServerInfo, {
    instructions: serverInstructions({ canSendEmail: Boolean(emailApiKey) }),
  })
  registerProfileTool(server)
  registerProjectTools(server)
  registerBackgroundTool(server)
  registerContactTool(server)
  if (emailApiKey) {
    registerSendEmailTool(server, resendAgentMessageSender(emailApiKey))
  }
  registerResumeResource(server)
  return server
}
