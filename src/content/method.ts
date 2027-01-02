import { z } from '#/utils/zod'

import { m } from '#/paraglide/messages'
import { message, text } from '#/utils/fields'

export const methodSchema = z
  .array(
    z.strictObject({
      actor: message,
      title: message,
      description: message,
      tools: z.array(z.union([text, message])).min(1),
    }),
  )
  .min(1)

export type Method = z.infer<typeof methodSchema>

export const method = methodSchema.parse([
  {
    actor: m.home_method_actor_me,
    title: m.home_method_frame_title,
    description: m.home_method_frame_description,
    tools: ['CLAUDE.md', 'AGENTS.md'],
  },
  {
    actor: m.home_method_actor_agent,
    title: m.home_method_propose_title,
    description: m.home_method_propose_description,
    tools: ['Claude Code', 'Cursor'],
  },
  {
    actor: m.home_method_actor_guardrails,
    title: m.home_method_check_title,
    description: m.home_method_check_description,
    tools: ['ESLint', 'tsc', m.home_method_tool_tests, 'pre-commit'],
  },
  {
    actor: m.home_method_actor_me,
    title: m.home_method_review_title,
    description: m.home_method_review_description,
    tools: [m.home_method_tool_e2e, m.home_method_tool_review, 'PR'],
  },
])
