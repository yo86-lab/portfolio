import { z } from '#/utils/zod'

export const contactSubjects = ['job', 'project', 'question', 'other'] as const

export type ContactSubject = (typeof contactSubjects)[number]

export const contactLimits = {
  nameMax: 100,
  messageMin: 20,
  messageMax: 2000,
} as const

export const contactErrors = [
  'name_required',
  'name_max',
  'email_invalid',
  'subject_required',
  'message_min',
  'message_max',
] as const

export type ContactError = (typeof contactErrors)[number]

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'name_required' })
    .max(contactLimits.nameMax, { error: 'name_max' }),
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: 'email_invalid' })),
  subject: z
    .string()
    .pipe(z.enum(contactSubjects, { error: 'subject_required' })),
  message: z
    .string()
    .trim()
    .min(contactLimits.messageMin, { error: 'message_min' })
    .max(contactLimits.messageMax, { error: 'message_max' }),
  website: z.string(),
})

export type ContactFormInput = z.input<typeof contactFormSchema>

export type ContactFormOutput = z.output<typeof contactFormSchema>

export const emptyContactForm: ContactFormInput = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

export function isSpam({ website }: Pick<ContactFormInput, 'website'>) {
  return website.trim().length > 0
}

export function isContactError(value: unknown): value is ContactError {
  return contactErrors.some((error) => error === value)
}

const messageOf = (issue: unknown) =>
  typeof issue === 'object' && issue !== null && 'message' in issue
    ? issue.message
    : issue

export function firstContactError(issues: readonly unknown[]) {
  return issues.map(messageOf).find(isContactError)
}
