import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { paraglideVitePlugin } from '@inlang/paraglide-js'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { sentryTanstackStart } from '@sentry/tanstackstart-react/vite'
import { nitro } from 'nitro/vite'

import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'

import { env } from '#/env'
import { baseSecurityHeaders } from '#/utils/security-headers'

import { responsiveImages } from './vite-plugins/responsive-images.ts'

const uploadsToSentry = env.SENTRY_AUTH_TOKEN !== undefined

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    paraglideVitePlugin({ project: './project.inlang' }),
    tailwindcss(),
    responsiveImages(),
    tanstackStart(),
    sentryTanstackStart({
      authToken: env.SENTRY_AUTH_TOKEN,
      org: env.SENTRY_ORG,
      project: env.SENTRY_PROJECT,
      sourcemaps: { injectDebugIds: uploadsToSentry },
      release: uploadsToSentry
        ? undefined
        : { create: false, finalize: false, setCommits: false },
      autoInstrumentMiddleware: false,
      telemetry: false,
    }),
    nitro({
      preset: 'node-server',
      routeRules: { '/**': { headers: baseSecurityHeaders } },
    }),
    viteReact(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
})

export default config
