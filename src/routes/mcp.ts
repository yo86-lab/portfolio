import * as Sentry from '@sentry/tanstackstart-react'
import { createFileRoute } from '@tanstack/react-router'

import { createMcpRequestHandler } from '#/integrations/mcp/handle-request'
import { createMcpServer } from '#/integrations/mcp/server'
import { captureErrorOnce } from '#/integrations/sentry/capture-error'
import { requestClientIp } from '#/utils/request-client-ip.server'

// Stateless Streamable HTTP: every request gets its own server and transport.
const handleMcpRequest = createMcpRequestHandler({
  createServer: createMcpServer,
  report: captureErrorOnce,
})

const handle = ({ request }: { request: Request }) =>
  Sentry.startSpan(
    { name: `MCP ${request.method} /mcp`, op: 'mcp.server' },
    () => handleMcpRequest(request, requestClientIp()),
  )

export const Route = createFileRoute('/mcp')({
  server: {
    // Every method goes through the handler, so that refusals carry CORS headers too.
    handlers: { ANY: handle },
  },
})
