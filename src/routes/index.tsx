import { createFileRoute } from '@tanstack/react-router'

import { contributionsQueryOptions } from '#/integrations/github/get-contributions'
import { HomePage } from '#/pages/HomePage'

export const Route = createFileRoute('/')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(contributionsQueryOptions)
  },
  component: HomePage,
})
