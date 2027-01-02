import { captureErrorOnce } from '#/integrations/sentry/capture-error'

export async function captureFailure<TResult>(run: () => Promise<TResult>) {
  try {
    return await run()
  } catch (error) {
    if (error instanceof Error) captureErrorOnce(error)
    throw error
  }
}
