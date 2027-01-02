import * as Sentry from '@sentry/tanstackstart-react'

const objectEventIds = new WeakMap<object, string>()
const valueEventIds = new Map<unknown, string>()

const isObject = (value: unknown): value is object =>
  (typeof value === 'object' && value !== null) || typeof value === 'function'

const getEventId = (error: unknown) =>
  isObject(error) ? objectEventIds.get(error) : valueEventIds.get(error)

export function linkErrorToEvent(error: unknown, eventId: string) {
  if (isObject(error)) objectEventIds.set(error, eventId)
  else valueEventIds.set(error, eventId)
}

export function captureErrorOnce(error: unknown) {
  if (!Sentry.isEnabled()) return undefined

  const capturedEventId = getEventId(error)
  if (capturedEventId) return capturedEventId

  const eventId = Sentry.captureException(error)
  linkErrorToEvent(error, eventId)
  return eventId
}
