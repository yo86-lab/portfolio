import { z } from '#/utils/zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { site, siteSchema } from '#/content/site'
import {
  jsonResult,
  readOnly,
  registerTool,
} from '#/integrations/mcp/register-tool'
import { serverUrl } from '#/utils/site-url.server'

const { shape } = siteSchema

const contactOutput = z.strictObject({
  email: shape.email,
  linkedin: shape.linkedin,
  github: shape.github,
  website: z.url(),
})

export function getContact(): z.infer<typeof contactOutput> {
  return {
    email: site.email,
    linkedin: site.linkedin,
    github: site.github,
    website: serverUrl('/'),
  }
}

export function registerContactTool(server: McpServer) {
  registerTool(server, {
    name: 'get_contact',
    title: 'Contact',
    description:
      'Returns how to reach Yoann Auroy: email address, LinkedIn, GitHub and website. Use it when the user wants to get in touch with him.',
    annotations: readOnly,
    inputSchema: z.strictObject({}),
    outputSchema: contactOutput,
    handler: () => jsonResult(getContact()),
  })
}
