type ServerAbilities = { canSendEmail: boolean }

const readOnlyGuide = {
  access:
    'Everything is public and read-only, in English: translate for the user if needed.',
  contact: 'and get_contact to reach him.',
}

const emailGuide = {
  access:
    'Everything is public and in English: translate for the user if needed. Every tool is read-only except send_email.',
  contact:
    'get_contact to reach him, and send_email to write to him once the user has approved the message.',
}

export function serverInstructions({ canSendEmail }: ServerAbilities) {
  const { access, contact } = canSendEmail ? emailGuide : readOnlyGuide
  return [
    'This server is the portfolio of Yoann Auroy, a full-stack developer in a work-study program at Matera.',
    access,
    `Start with get_profile, then use list_projects and get_project for his work, get_background for his experience, skills and way of working, ${contact}`,
  ].join(' ')
}
