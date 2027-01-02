import { describe, expect, it } from 'vitest'

import { serverInstructions } from './instructions'

describe('serverInstructions', () => {
  it('presents a read-only server when emails cannot be sent', () => {
    const instructions = serverInstructions({ canSendEmail: false })

    expect(instructions).toContain('Everything is public and read-only')
    expect(instructions).toMatch(/, and get_contact to reach him\.$/)
    expect(instructions).not.toContain('send_email')
  })

  it('presents send_email as the only tool that is not read-only', () => {
    const instructions = serverInstructions({ canSendEmail: true })

    expect(instructions).not.toContain('public and read-only')
    expect(instructions).toContain('read-only except send_email')
    expect(instructions).toMatch(
      /and send_email to write to him once the user has approved the message\.$/,
    )
  })
})
