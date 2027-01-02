import {
  sentryGlobalFunctionMiddleware,
  sentryGlobalRequestMiddleware,
} from '@sentry/tanstackstart-react'
import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from '@tanstack/react-start'

import { captureFailure } from '#/integrations/sentry/capture-failure'
import { serverErrorAdapter } from '#/integrations/sentry/server-error-adapter'

const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === 'serverFn',
})

const captureFailureMiddleware = createMiddleware({ type: 'function' }).server(
  ({ next }) => captureFailure(() => next()),
)

export const startInstance = createStart(() => ({
  requestMiddleware: [sentryGlobalRequestMiddleware, csrfMiddleware],
  functionMiddleware: [
    sentryGlobalFunctionMiddleware,
    captureFailureMiddleware,
  ],
  serializationAdapters: [serverErrorAdapter],
}))
