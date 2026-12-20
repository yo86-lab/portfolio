import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { m } from '#/paraglide/messages'

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter()
  const queryErrorResetBoundary = useQueryErrorResetBoundary()

  const retry = async () => {
    queryErrorResetBoundary.reset()
    await router.invalidate()
    reset()
  }

  return (
    <main role="alert" className="p-8">
      <h1 className="text-2xl font-bold">{m.error_title()}</h1>
      <p className="mt-2">{m.error_description()}</p>
      <button
        type="button"
        onClick={retry}
        className="mt-4 cursor-pointer rounded-sm border px-3 py-1"
      >
        {m.error_retry()}
      </button>
    </main>
  )
}
