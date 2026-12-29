import { z } from 'zod'

import { m } from '#/paraglide/messages'
import { hasDuplicates, message, slug } from '#/utils/fields'

export const faqSchema = z
  .array(
    z.strictObject({
      id: slug,
      question: message,
      answer: message,
    }),
  )
  .min(1)
  .refine((entries) => !hasDuplicates(entries.map(({ id }) => id)), {
    message: 'Question ids must be unique',
  })

export type FaqEntry = z.infer<typeof faqSchema>[number]

export const faq = faqSchema.parse([
  {
    id: 'career-change',
    question: m.about_faq_career_change_question,
    answer: m.about_faq_career_change_answer,
  },
  {
    id: 'availability',
    question: m.about_faq_availability_question,
    answer: m.about_faq_availability_answer,
  },
  {
    id: 'remote',
    question: m.about_faq_remote_question,
    answer: m.about_faq_remote_answer,
  },
  {
    id: 'ai',
    question: m.about_faq_ai_question,
    answer: m.about_faq_ai_answer,
  },
])
