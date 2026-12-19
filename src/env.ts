import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const env = createEnv({
  server: {
    // Public base URL of the deployed app, e.g. https://example.com
    SERVER_URL: z.url().optional(),

    // Sentry sourcemap upload, read at build time by the Sentry Vite plugin.
    // Declared here so they are documented; uploads are skipped when unset.
    SENTRY_ORG: z.string().min(1).optional(),
    SENTRY_PROJECT: z.string().min(1).optional(),
    SENTRY_AUTH_TOKEN: z.string().min(1).optional(),
  },

  // Client vars must use this prefix (enforced at type level and runtime).
  clientPrefix: 'VITE_',

  client: {
    VITE_APP_TITLE: z.string().min(1).optional(),
    // Also read by instrument.server.mjs; Sentry is disabled when unset.
    VITE_SENTRY_DSN: z.url().optional(),
  },

  // Vite only exposes VITE_* vars on import.meta.env, so merge process.env on
  // the server to make server vars available too.
  runtimeEnv: {
    ...(typeof process === 'undefined' ? {} : process.env),
    ...import.meta.env,
  },

  // Treat `FOO=` as unset so optional vars and defaults behave as expected.
  emptyStringAsUndefined: true,
})
