import { describe, expect, it } from 'vitest'

import { mcp, mcpSchema } from './mcp'

const client = { id: 'claude-code', name: 'Claude Code', snippet: 'claude' }
const valid = { endpoint: 'https://example.com/mcp', clients: [client] }

describe('mcp', () => {
  it('points every client to the endpoint of the site', () => {
    expect(mcp.endpoint).toBe('https://yoannauroy.fr/mcp')
    for (const { snippet } of mcp.clients) {
      expect(snippet).toContain(mcp.endpoint)
    }
  })
})

describe('mcpSchema', () => {
  it('accepts clients with distinct ids', () => {
    expect(mcpSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects two clients with the same id', () => {
    expect(
      mcpSchema.safeParse({ ...valid, clients: [client, client] }).success,
    ).toBe(false)
  })
})
