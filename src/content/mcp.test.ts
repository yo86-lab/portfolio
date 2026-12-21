import { describe, expect, it } from 'vitest'

import { mcp, mcpSchema } from './mcp'

const client = { id: 'claude-code', name: 'Claude Code', snippet: 'claude' }

describe('mcp', () => {
  it('passes its schema', () => {
    expect(mcpSchema.safeParse(mcp).success).toBe(true)
  })

  it('points every client at the endpoint', () => {
    for (const { snippet } of mcp.clients) {
      expect(snippet).toContain(mcp.endpoint)
    }
  })
})

describe('mcpSchema', () => {
  const valid = { endpoint: 'https://example.com/mcp', clients: [client] }

  it('accepts an https endpoint and its clients', () => {
    expect(mcpSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects an endpoint that is not https', () => {
    expect(
      mcpSchema.safeParse({ ...valid, endpoint: 'http://example.com/mcp' })
        .success,
    ).toBe(false)
  })

  it('rejects two clients with the same id', () => {
    expect(
      mcpSchema.safeParse({ ...valid, clients: [client, client] }).success,
    ).toBe(false)
  })

  it('rejects a client id that is not kebab-case', () => {
    expect(
      mcpSchema.safeParse({ ...valid, clients: [{ ...client, id: 'Claude' }] })
        .success,
    ).toBe(false)
  })
})
