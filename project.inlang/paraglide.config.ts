import { defineConfig } from '@inlang/paraglide-js'

// Compiler options shared by the Vite plugin (vite.config.ts) and the CLI
// (`pnpm typecheck`). Paths are resolved from the repository root.
export default defineConfig({
  outdir: './src/paraglide',
  strategy: ['url', 'baseLocale'],
})
