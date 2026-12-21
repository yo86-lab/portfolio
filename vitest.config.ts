import { defineConfig } from 'vitest/config'
import { paraglideVitePlugin } from '@inlang/paraglide-js'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [paraglideVitePlugin({ project: './project.inlang' })],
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
        'src/content/approach.ts',
        'src/content/method.ts',
        'src/content/profile.ts',
        'src/server.ts',
        'src/start.ts',
      ],
      thresholds: { 100: true },
    },
  },
})
