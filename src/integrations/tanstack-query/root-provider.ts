import { QueryClient, environmentManager } from '@tanstack/react-query'

const STALE_TIME_MS = 60_000
const CLIENT_RETRY_COUNT = 2

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: STALE_TIME_MS,
        retry: environmentManager.isServer() ? false : CLIENT_RETRY_COUNT,
      },
    },
  })

  return {
    queryClient,
  }
}
