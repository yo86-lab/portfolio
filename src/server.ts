import { wrapFetchWithSentry } from '@sentry/tanstackstart-react'
import handler from '@tanstack/react-start/server-entry'

import { env } from '#/env'
import { paraglideMiddleware } from '#/paraglide/server'
import { runWithCspNonce } from '#/utils/csp-nonce.server'
import {
  createNonce,
  requestSecurityHeaders,
  withHeaders,
} from '#/utils/security-headers'

export default wrapFetchWithSentry({
  async fetch(req: Request, opts): Promise<Response> {
    const nonce = createNonce()
    const response = await runWithCspNonce(nonce, () =>
      paraglideMiddleware(req, () => handler.fetch(req, opts)),
    )

    return withHeaders(
      response,
      requestSecurityHeaders({
        nonce,
        sentryDsn: env.VITE_SENTRY_DSN,
        isProduction: env.VITE_SENTRY_ENVIRONMENT === 'production',
        isDevServer: env.MODE === 'development',
      }),
    )
  },
})
