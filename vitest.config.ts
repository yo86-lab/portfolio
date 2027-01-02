import { defineConfig } from 'vitest/config'
import { paraglideVitePlugin } from '@inlang/paraglide-js'

import { responsiveImages } from './vite-plugins/responsive-images.ts'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    paraglideVitePlugin({ project: './project.inlang' }),
    responsiveImages(),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reportsDirectory: './coverage',
      reporter: ['text', 'html', ['text', { file: 'coverage.txt' }]],
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.test.ts',
        'src/paraglide/**',
        'src/routeTree.gen.ts',
        'src/routes/**',
        'src/env.ts',
        'src/server.ts',
        'src/integrations/github/get-contributions.ts',
        'src/integrations/email/send-contact-message.ts',
        'src/pages/contact/private/contact-form/private/submit-contact-form.ts',
        'src/start.ts',
      ],
      thresholds: { 100: true },
    },
  },
})
