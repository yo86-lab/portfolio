import { describe, expect, it, vi } from 'vitest'

import { countMessages, readPayload } from './read-payload'

function request(body: BodyInit | null, headers?: HeadersInit) {
  return new Request('http://localhost/mcp', {
    method: 'POST',
    headers,
    body,
    duplex: 'half',
  } as RequestInit)
}

function endlessBody() {
  const pull = vi.fn((controller: ReadableStreamDefaultController) =>
    controller.enqueue(new Uint8Array(10)),
  )
  return { body: new ReadableStream({ pull }), pull }
}

describe('readPayload', () => {
  it('parses a body up to the limit, counted in bytes', async () => {
    expect(await readPayload(request('"é"'), 4)).toEqual({
      status: 'parsed',
      content: 'é',
    })
    expect(await readPayload(request('"é"'), 3)).toEqual({ status: 'tooLarge' })
  })

  it('refuses a declared length over the limit without reading the body', async () => {
    const oversized = request('{}', { 'Content-Length': '101' })

    expect(await readPayload(oversized, 100)).toEqual({ status: 'tooLarge' })
    expect(oversized.bodyUsed).toBe(false)
  })

  it.each([
    ['is missing', undefined],
    ['lies', { 'Content-Length': '2' }],
  ])(
    'stops reading past the limit when Content-Length %s',
    async (_, headers) => {
      const { body, pull } = endlessBody()

      expect(await readPayload(request(body, headers), 100)).toEqual({
        status: 'tooLarge',
      })
      expect(pull.mock.calls.length).toBeLessThan(15)
    },
  )

  it.each([
    ['invalid JSON', 'not json'],
    ['no body', null],
    [
      'an interrupted body',
      new ReadableStream({
        start: (controller) => controller.error(new Error('aborted')),
      }),
    ],
  ])('finds %s unreadable', async (_, body) => {
    expect(await readPayload(request(body), 100)).toEqual({
      status: 'unreadable',
    })
  })
})

describe('countMessages', () => {
  it.each([
    ['each message of a batch', { status: 'parsed', content: [{}, {}] }, 2],
    ['an empty batch as one', { status: 'parsed', content: [] }, 1],
    ['a single message', { status: 'parsed', content: {} }, 1],
    ['an unreadable body as one', { status: 'unreadable' }, 1],
    ['an oversized body as one', { status: 'tooLarge' }, 1],
  ] as const)('counts %s', (_, payload, count) => {
    expect(countMessages(payload)).toBe(count)
  })
})
