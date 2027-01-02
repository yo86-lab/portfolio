import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { registerResource } from '#/integrations/mcp/register-resource'
import resumeDataUrl from '../../../../public/resume.pdf?inline'

const uri = 'portfolio://resume.pdf'
const mimeType = 'application/pdf'
const resumeBase64 = resumeDataUrl.slice(resumeDataUrl.indexOf(',') + 1)

export function registerResumeResource(server: McpServer) {
  registerResource(server, {
    name: 'resume-pdf',
    uri,
    title: 'Resume (PDF)',
    description:
      'The resume of Yoann Auroy as a PDF file, in French: the same file as the one offered for download on his website. For the same background in English, call get_background.',
    mimeType,
    read: () => ({ contents: [{ uri, mimeType, blob: resumeBase64 }] }),
  })
}
