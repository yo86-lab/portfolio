import { z } from '#/utils/zod'

import { hasDuplicates, httpsUrl, slug, text } from '#/utils/fields'
import { absoluteUrl } from '#/utils/site-url'

export const mcpSchema = z.strictObject({
  endpoint: httpsUrl,
  clients: z
    .array(
      z.strictObject({
        id: slug,
        name: text,
        snippet: text,
        file: text.optional(),
      }),
    )
    .min(1)
    .refine((clients) => !hasDuplicates(clients.map(({ id }) => id)), {
      message: 'Each MCP client needs a unique id',
    }),
})

export type Mcp = z.infer<typeof mcpSchema>

const endpoint = absoluteUrl('/mcp')

export const mcp = mcpSchema.parse({
  endpoint,
  clients: [
    {
      id: 'claude-code',
      name: 'Claude Code',
      snippet: `claude mcp add --transport http yoann_auroy ${endpoint}`,
    },
    {
      id: 'codex',
      name: 'Codex',
      snippet: `codex mcp add yoann_auroy --url ${endpoint}`,
    },
    {
      id: 'cursor',
      name: 'Cursor',
      file: '~/.cursor/mcp.json',
      snippet: JSON.stringify(
        { mcpServers: { yoann_auroy: { url: endpoint } } },
        null,
        2,
      ),
    },
  ],
})
