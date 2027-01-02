import { createSerializationAdapter } from '@tanstack/react-router'

import {
  captureErrorOnce,
  linkErrorToEvent,
} from '#/integrations/sentry/capture-error'

export const serverErrorMessage = 'Internal server error'

type SerializedServerError = { eventId: string | undefined }

export const serverErrorAdapter = createSerializationAdapter({
  key: 'server-error',
  test: (value): value is Error => value instanceof Error,
  toSerializable: (error): SerializedServerError => {
    const eventId = captureErrorOnce(error)
    if (!eventId) console.error(error)
    return { eventId }
  },
  fromSerializable: ({ eventId }) => {
    const error = new Error(serverErrorMessage)
    if (eventId) linkErrorToEvent(error, eventId)
    return error
  },
})
