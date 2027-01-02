import { createEnv } from '@t3-oss/env-core'
import { z } from '#/utils/zod'

const buildEnv = { ...import.meta.env }

export const env = createEnv({
  server: {
    MODE: z.string().default('production'),
    SERVER_URL: z.url().optional(),
    SENTRY_ORG: z.string().min(1).optional(),
    SENTRY_PROJECT: z.string().min(1).optional(),
    SENTRY_AUTH_TOKEN: z.string().min(1).optional(),
    GITHUB_TOKEN: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    CONTACT_FROM: z.string().min(1).optional(),
    CONTACT_TO: z.email().optional(),
    TRUST_PROXY_HEADER: z.string().trim().toLowerCase().min(1).optional(),
  },

  clientPrefix: 'VITE_',

  client: {
    VITE_APP_TITLE: z.string().min(1).optional(),
    VITE_SENTRY_DSN: z.url().optional(),
    VITE_SENTRY_ENVIRONMENT: z.string().min(1).default('development'),
  },

  runtimeEnv: {
    ...buildEnv,
    ...(typeof process === 'undefined' ? {} : process.env),
    MODE: buildEnv.MODE,
  },

  emptyStringAsUndefined: true,
})
