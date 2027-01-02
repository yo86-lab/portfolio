import { describe, expect, it } from 'vitest'

import {
  contactFormSchema,
  contactLimits,
  emptyContactForm,
  firstContactError,
  isContactError,
  isSpam,
} from './contact-form'

const valid = {
  name: 'Camille Martin',
  email: 'camille.martin@example.com',
  subject: 'job',
  message: 'Hello Yoann, we are hiring a full-stack developer.',
  website: '',
}

function errorsOf(input: Record<string, string>) {
  const result = contactFormSchema.safeParse(input)
  return result.success
    ? []
    : result.error.issues.map(({ path, message }) => [path.join('.'), message])
}

describe('contactFormSchema', () => {
  it('accepts a complete message and trims the text fields', () => {
    expect(
      contactFormSchema.parse({
        ...valid,
        name: '  Camille Martin ',
        email: ' camille.martin@example.com ',
      }),
    ).toEqual(valid)
  })

  it('reports every missing field of an empty form', () => {
    expect(errorsOf(emptyContactForm)).toEqual([
      ['name', 'name_required'],
      ['email', 'email_invalid'],
      ['subject', 'subject_required'],
      ['message', 'message_min'],
    ])
  })

  it('rejects a name made of spaces', () => {
    expect(errorsOf({ ...valid, name: '   ' })).toEqual([
      ['name', 'name_required'],
    ])
  })

  it('rejects a name that is too long', () => {
    expect(
      errorsOf({ ...valid, name: 'a'.repeat(contactLimits.nameMax + 1) }),
    ).toEqual([['name', 'name_max']])
  })

  it('rejects an email address without a domain', () => {
    expect(errorsOf({ ...valid, email: 'camille@example' })).toEqual([
      ['email', 'email_invalid'],
    ])
  })

  it('rejects an unknown subject', () => {
    expect(errorsOf({ ...valid, subject: 'spam' })).toEqual([
      ['subject', 'subject_required'],
    ])
  })

  it('accepts a message of exactly the minimum and maximum length', () => {
    for (const length of [contactLimits.messageMin, contactLimits.messageMax]) {
      expect(errorsOf({ ...valid, message: 'a'.repeat(length) })).toEqual([])
    }
  })

  it('rejects a message that is too short once trimmed', () => {
    expect(
      errorsOf({
        ...valid,
        message: ` ${'a'.repeat(contactLimits.messageMin - 1)} `,
      }),
    ).toEqual([['message', 'message_min']])
  })

  it('rejects a message that is too long', () => {
    expect(
      errorsOf({ ...valid, message: 'a'.repeat(contactLimits.messageMax + 1) }),
    ).toEqual([['message', 'message_max']])
  })
})

describe('isSpam', () => {
  it('flags a form whose hidden field was filled', () => {
    expect(isSpam({ website: 'https://spam.example' })).toBe(true)
  })

  it('lets through a form whose hidden field is empty', () => {
    expect(isSpam({ website: ' ' })).toBe(false)
  })
})

describe('isContactError', () => {
  it('recognises the error codes of the schema', () => {
    expect(isContactError('message_min')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isContactError('Required')).toBe(false)
    expect(isContactError(undefined)).toBe(false)
  })
})

describe('firstContactError', () => {
  it('returns the first error code of schema issues', () => {
    expect(
      firstContactError([undefined, { message: 'message_min' }, 'name_max']),
    ).toBe('message_min')
  })

  it('accepts error codes given as plain strings', () => {
    expect(firstContactError(['email_invalid'])).toBe('email_invalid')
  })

  it('ignores anything that is not an error code', () => {
    expect(firstContactError([null, { message: 'Invalid' }, 42])).toBe(
      undefined,
    )
  })
})
